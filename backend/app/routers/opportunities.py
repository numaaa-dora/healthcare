from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from datetime import datetime

from app.database import get_db
from app.models.opportunity import Opportunity, OpportunityStageEnum
from app.models.lead import Lead
from app.schemas.opportunity import (
    OpportunityOut, OpportunityStageUpdate, CopilotChatRequest, CopilotChatResponse
)
from app.services.copilot_service import copilot_service
from app.services.compliance_service import compliance_service

router = APIRouter(prefix="/opportunities", tags=["Opportunities"])

@router.get("", response_model=List[OpportunityOut])
def list_opportunities(
    stage: Optional[str] = None,
    stalled_only: bool = False,
    therapeutic_area: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Opportunity)
    if stage and stage != "All":
        query = query.filter(Opportunity.stage == stage)
    if stalled_only:
        query = query.filter(Opportunity.is_stalled == True)
    if therapeutic_area and therapeutic_area != "All":
        query = query.filter(Opportunity.therapeutic_area == therapeutic_area)

    opps = query.order_by(Opportunity.updated_at.desc()).all()
    results = []
    for opp in opps:
        # Generate NBA if empty
        if not opp.next_best_action:
            opp.next_best_action = copilot_service.recommend_next_best_action(opp.lead, opp)
        
        rep_name = opp.assigned_rep.name if opp.assigned_rep else (opp.lead.assigned_rep.name if opp.lead and opp.lead.assigned_rep else "Unassigned")
        lead_org = opp.lead.organization_name if opp.lead else "Unknown Facility"
        lead_name = opp.lead.name if opp.lead else "Primary HCP"
        lead_terr = opp.lead.territory if opp.lead else "National"

        item = OpportunityOut.model_validate(opp)
        item.assigned_rep_name = rep_name
        item.lead_organization = lead_org
        item.lead_name = lead_name
        item.lead_territory = lead_terr
        results.append(item)
    return results

@router.get("/{id}", response_model=OpportunityOut)
def get_opportunity(id: int, db: Session = Depends(get_db)):
    opp = db.query(Opportunity).filter(Opportunity.id == id).first()
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")

    if not opp.next_best_action:
        opp.next_best_action = copilot_service.recommend_next_best_action(opp.lead, opp)
    if not opp.executive_summary:
        opp.executive_summary = copilot_service.generate_lead_summary(opp.lead)
    
    rep_name = opp.assigned_rep.name if opp.assigned_rep else (opp.lead.assigned_rep.name if opp.lead and opp.lead.assigned_rep else "Unassigned")
    out = OpportunityOut.model_validate(opp)
    out.assigned_rep_name = rep_name
    out.lead_organization = opp.lead.organization_name if opp.lead else "Unknown Facility"
    out.lead_name = opp.lead.name if opp.lead else "Primary HCP"
    out.lead_territory = opp.lead.territory if opp.lead else "National"
    return out

@router.patch("/{id}/stage")
def update_stage(id: int, payload: OpportunityStageUpdate, db: Session = Depends(get_db)):
    opp = db.query(Opportunity).filter(Opportunity.id == id).first()
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")

    old_stage = opp.stage
    opp.stage = payload.stage
    opp.days_in_current_stage = 0
    opp.is_stalled = False
    opp.stalled_reason = None
    opp.updated_at = datetime.utcnow()

    # Dynamic conversion probability adjustments by stage
    stage_probs = {
        OpportunityStageEnum.QUALIFICATION.value: 30.0,
        OpportunityStageEnum.SCIENTIFIC_ENGAGEMENT.value: 45.0,
        OpportunityStageEnum.PRODUCT_EVALUATION.value: 62.0,
        OpportunityStageEnum.COMMERCIAL_PROPOSAL.value: 78.0,
        OpportunityStageEnum.CONTRACT_PROCUREMENT.value: 90.0,
        OpportunityStageEnum.CLOSED_WON.value: 100.0,
        OpportunityStageEnum.CLOSED_LOST.value: 0.0
    }
    if payload.stage in stage_probs:
        opp.conversion_probability_pct = stage_probs[payload.stage]

    # Recalculate Next Best Action
    opp.next_best_action = copilot_service.recommend_next_best_action(opp.lead, opp)

    compliance_service.record_audit(
        db=db,
        entity_type="Opportunity",
        entity_id=opp.id,
        entity_name=opp.title,
        action="Stage Advanced",
        actor_role=payload.actor_role,
        actor_name=payload.actor_name,
        details={
            "old_stage": old_stage,
            "new_stage": payload.stage,
            "probability": opp.conversion_probability_pct,
            "notes": payload.notes
        }
    )
    db.commit()
    db.refresh(opp)

    return {"status": "success", "stage": opp.stage, "probability": opp.conversion_probability_pct}

@router.get("/{id}/brief")
def get_opportunity_brief(id: int, tone: str = "scientific", db: Session = Depends(get_db)):
    opp = db.query(Opportunity).filter(Opportunity.id == id).first()
    if not opp:
        raise HTTPException(status_code=404, detail="Opportunity not found")

    lead = opp.lead
    prep_brief = copilot_service.generate_meeting_prep_brief(lead, opp)
    pitch = copilot_service.generate_outreach_pitch(lead, tone=tone)
    nba = copilot_service.recommend_next_best_action(lead, opp)
    summary = copilot_service.generate_lead_summary(lead)

    return {
        "opportunity_id": opp.id,
        "lead_id": lead.id,
        "executive_summary": summary,
        "meeting_prep_brief": prep_brief,
        "outreach_pitch": pitch,
        "next_best_action": nba
    }

@router.post("/copilot-chat", response_model=CopilotChatResponse)
async def copilot_chat(payload: CopilotChatRequest, db: Session = Depends(get_db)):
    lead = None
    opp = None
    if payload.lead_id:
        lead = db.query(Lead).filter(Lead.id == payload.lead_id).first()
    if payload.opportunity_id:
        opp = db.query(Opportunity).filter(Opportunity.id == payload.opportunity_id).first()
        if opp and not lead:
            lead = opp.lead

    answer = await copilot_service.answer_copilot_query(
        query=payload.query,
        lead=lead,
        opp=opp,
        additional_context=payload.context or ""
    )

    from app.config import settings
    source = "GenAI Model" if settings.OPENAI_API_KEY else "Clinical Rules Engine"

    return CopilotChatResponse(
        query=payload.query,
        response=answer,
        source=source
    )
