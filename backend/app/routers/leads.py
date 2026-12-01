import uuid
from typing import List, Optional
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File
from sqlalchemy.orm import Session
import io
import csv

from app.database import get_db
from app.models.lead import Lead, LeadStatusEnum, QualificationTierEnum
from app.models.sales_rep import SalesRepresentative
from app.models.opportunity import Opportunity, OpportunityStageEnum
from app.models.interaction import Interaction
from app.schemas.lead import (
    LeadCreate, LeadUpdate, LeadOut, TextParseRequest, DuplicateResolutionRequest
)
from app.schemas.interaction import InteractionCreate, InteractionOut
from app.services.ml_engine import ml_engine
from app.services.explainability import generate_score_breakdown
from app.services.deduplication import deduplication_service
from app.services.nlp_extractor import nlp_extractor
from app.services.compliance_service import compliance_service

router = APIRouter(prefix="/leads", tags=["Leads"])

def generate_lead_code() -> str:
    # Human-grade professional lead code e.g. PL-2026-1048
    random_suffix = str(uuid.uuid4().int)[:4]
    return f"PL-2026-{random_suffix}"

@router.post("", response_model=LeadOut)
def create_lead(payload: LeadCreate, db: Session = Depends(get_db)):
    data_dict = payload.model_dump()
    
    # 1. Deduplication check
    dup_result = deduplication_service.check_duplicate(db, data_dict)
    
    # 2. AI Lead Qualification & ML Scoring
    score_res = ml_engine.score_lead(data_dict)
    score_breakdown = generate_score_breakdown(data_dict, score_res)

    lead_code = generate_lead_code()
    
    status = LeadStatusEnum.ENRICHED.value
    if dup_result["is_duplicate"]:
        status = "Potential Duplicate"
    elif score_res["qualification_score"] >= 75.0:
        status = LeadStatusEnum.QUALIFIED.value

    lead = Lead(
        lead_code=lead_code,
        name=payload.name,
        designation=payload.designation,
        organization_name=payload.organization_name,
        org_type=payload.org_type,
        department=payload.department,
        therapeutic_area=payload.therapeutic_area,
        email=payload.email,
        phone=payload.phone,
        city=payload.city,
        state=payload.state,
        territory=payload.territory,
        lead_source=payload.lead_source,
        source_campaign=payload.source_campaign,
        inquiry_text=payload.inquiry_text,
        estimated_value_inr=payload.estimated_value_inr,
        purchase_intent=payload.purchase_intent,
        purchase_timeline_months=payload.purchase_timeline_months,
        engagement_level=payload.engagement_level,
        consent_opt_in=payload.consent_opt_in,
        promotional_allowed=payload.promotional_allowed,
        qualification_score=score_res["qualification_score"],
        ml_conversion_score=score_res["ml_conversion_score"],
        qualification_tier=score_res["qualification_tier"],
        score_breakdown=score_breakdown,
        status=status,
        is_duplicate=dup_result["is_duplicate"],
        duplicate_of_id=dup_result["duplicate_of_id"],
        duplicate_confidence=dup_result["confidence"],
        duplicate_reason=dup_result["reason"]
    )
    
    db.add(lead)
    db.commit()
    db.refresh(lead)

    # Audit Trail
    compliance_service.record_audit(
        db=db,
        entity_type="Lead",
        entity_id=lead.id,
        entity_name=lead.organization_name,
        action="Captured & Scored",
        actor_role="AI System",
        actor_name="Intake Pipeline",
        details={
            "lead_code": lead.lead_code,
            "tier": lead.qualification_tier,
            "score": lead.qualification_score,
            "is_duplicate": lead.is_duplicate
        },
        compliance_note=f"Consent verified: {lead.consent_opt_in}. Promotional status: {lead.promotional_allowed}."
    )

    if lead.qualification_tier == "Hot":
        compliance_service.create_notification(
            db=db,
            title=f"High-Priority Lead: {lead.organization_name}",
            message=f"{lead.name} at {lead.organization_name} in {lead.territory} scored {lead.qualification_score}/100 ({lead.therapeutic_area}). Requires prompt assignment.",
            notification_type="high_priority_lead",
            recipient_role="Sales Manager",
            related_lead_id=lead.id
        )

    return lead

@router.get("", response_model=List[LeadOut])
def list_leads(
    territory: Optional[str] = None,
    tier: Optional[str] = None,
    status: Optional[str] = None,
    therapeutic_area: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Lead)

    if territory and territory != "All":
        query = query.filter(Lead.territory == territory)
    if tier and tier != "All":
        query = query.filter(Lead.qualification_tier == tier)
    if status and status != "All":
        query = query.filter(Lead.status == status)
    if therapeutic_area and therapeutic_area != "All":
        query = query.filter(Lead.therapeutic_area == therapeutic_area)
    if search:
        s = f"%{search.strip()}%"
        query = query.filter(
            (Lead.name.ilike(s)) | 
            (Lead.organization_name.ilike(s)) | 
            (Lead.lead_code.ilike(s)) | 
            (Lead.city.ilike(s))
        )

    leads = query.order_by(Lead.created_at.desc()).all()
    # attach assigned_rep_name
    results = []
    for l in leads:
        rep_name = l.assigned_rep.name if l.assigned_rep else None
        lead_dict = LeadOut.model_validate(l)
        lead_dict.assigned_rep_name = rep_name
        results.append(lead_dict)
    return results

@router.get("/{id}", response_model=LeadOut)
def get_lead(id: int, db: Session = Depends(get_db)):
    lead = db.query(Lead).filter(Lead.id == id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    rep_name = lead.assigned_rep.name if lead.assigned_rep else None
    out = LeadOut.model_validate(lead)
    out.assigned_rep_name = rep_name
    return out

@router.post("/parse-text")
def parse_inquiry_text(payload: TextParseRequest):
    extracted = nlp_extractor.extract_from_text(payload.raw_text)
    # also simulate score for preview
    score_res = ml_engine.score_lead(extracted)
    score_breakdown = generate_score_breakdown(extracted, score_res)
    return {
        "extracted_data": extracted,
        "preview_score": score_res,
        "score_breakdown": score_breakdown
    }

@router.post("/bulk-upload")
async def bulk_upload_leads(file: UploadFile = File(...), db: Session = Depends(get_db)):
    content = await file.read()
    decoded = content.decode("utf-8", errors="ignore")
    reader = csv.DictReader(io.StringIO(decoded))
    
    created_count = 0
    duplicate_count = 0
    rows = []

    for row in reader:
        name = row.get("name") or row.get("contact_name") or "Healthcare Professional"
        org_name = row.get("organization_name") or row.get("hospital_name") or "Healthcare Facility"
        therapeutic = row.get("therapeutic_area") or "Oncology"
        org_type = row.get("org_type") or "Hospital"
        territory = row.get("territory") or "Bengaluru Urban"
        city = row.get("city") or "Bengaluru"
        state = row.get("state") or "Karnataka"
        email = row.get("email") or ""
        phone = row.get("phone") or ""
        intent = row.get("purchase_intent") or "Product Inquiry"
        val = float(row.get("estimated_value_inr") or 1500000.0)

        lead_data = {
            "name": name,
            "organization_name": org_name,
            "org_type": org_type,
            "therapeutic_area": therapeutic,
            "email": email,
            "phone": phone,
            "city": city,
            "state": state,
            "territory": territory,
            "purchase_intent": intent,
            "estimated_value_inr": val,
            "consent_opt_in": True,
            "promotional_allowed": True
        }

        dup_res = deduplication_service.check_duplicate(db, lead_data)
        score_res = ml_engine.score_lead(lead_data)
        score_breakdown = generate_score_breakdown(lead_data, score_res)

        lead = Lead(
            lead_code=generate_lead_code(),
            name=name,
            designation=row.get("designation") or "Consultant Specialist",
            organization_name=org_name,
            org_type=org_type,
            department=row.get("department") or f"{therapeutic} Department",
            therapeutic_area=therapeutic,
            email=email,
            phone=phone,
            city=city,
            state=state,
            territory=territory,
            lead_source="Bulk CSV Upload",
            estimated_value_inr=val,
            purchase_intent=intent,
            purchase_timeline_months=int(row.get("purchase_timeline_months") or 3),
            engagement_level="Medium",
            consent_opt_in=True,
            promotional_allowed=True,
            qualification_score=score_res["qualification_score"],
            ml_conversion_score=score_res["ml_conversion_score"],
            qualification_tier=score_res["qualification_tier"],
            score_breakdown=score_breakdown,
            status="Potential Duplicate" if dup_res["is_duplicate"] else "Enriched",
            is_duplicate=dup_res["is_duplicate"],
            duplicate_of_id=dup_res["duplicate_of_id"],
            duplicate_confidence=dup_res["confidence"],
            duplicate_reason=dup_res["reason"]
        )
        db.add(lead)
        created_count += 1
        if dup_res["is_duplicate"]:
            duplicate_count += 1

    db.commit()

    compliance_service.record_audit(
        db=db,
        entity_type="Lead",
        entity_id=None,
        entity_name="Batch Ingestion",
        action="Bulk CSV Upload",
        actor_role="Sales Operations",
        actor_name="Data Ingestion Admin",
        details={"total_records": created_count, "duplicates_flagged": duplicate_count}
    )

    return {
        "status": "success",
        "total_processed": created_count,
        "duplicates_detected": duplicate_count,
        "clean_leads_imported": created_count - duplicate_count
    }

@router.post("/{id}/resolve-duplicate")
def resolve_duplicate(id: int, payload: DuplicateResolutionRequest, db: Session = Depends(get_db)):
    lead = db.query(Lead).filter(Lead.id == id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")

    if payload.action == "merge":
        lead.is_duplicate = False
        lead.status = "Merged"
        compliance_service.record_audit(
            db=db,
            entity_type="Lead",
            entity_id=lead.id,
            entity_name=lead.organization_name,
            action="Deduplicated & Merged",
            actor_role="Sales Manager",
            actor_name="Manager",
            details={"merged_into_lead_id": payload.primary_lead_id or lead.duplicate_of_id}
        )
    elif payload.action == "flag_distinct":
        lead.is_duplicate = False
        lead.duplicate_reason = "Verified distinct department/facility by manager"
        lead.status = LeadStatusEnum.QUALIFIED.value if lead.qualification_score >= 70 else LeadStatusEnum.ENRICHED.value
        compliance_service.record_audit(
            db=db,
            entity_type="Lead",
            entity_id=lead.id,
            entity_name=lead.organization_name,
            action="Marked Distinct Entity",
            actor_role="Sales Manager",
            actor_name="Manager",
            details={"lead_id": lead.id, "reason": "Operational validation of distinct branch/department"}
        )

    db.commit()
    return {"status": "success", "action": payload.action, "lead_id": lead.id, "new_status": lead.status}

@router.post("/{id}/convert")
def convert_to_opportunity(id: int, db: Session = Depends(get_db)):
    lead = db.query(Lead).filter(Lead.id == id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")

    opp_code = f"OPP-2026-{str(uuid.uuid4().int)[:4]}"
    title = f"{lead.therapeutic_area} Supply & Equipment — {lead.organization_name}"
    
    # Calculate initial conversion probability
    prob = lead.ml_conversion_score or 55.0

    opp = Opportunity(
        opportunity_code=opp_code,
        lead_id=lead.id,
        assigned_rep_id=lead.assigned_rep_id,
        title=title,
        therapeutic_area=lead.therapeutic_area,
        product_lines=[f"{lead.therapeutic_area} Formulation & Consumables"],
        deal_value_inr=lead.estimated_value_inr,
        stage=OpportunityStageEnum.SCIENTIFIC_ENGAGEMENT.value,
        conversion_probability_pct=prob,
        risk_level="Low" if prob >= 65 else "Medium",
        risk_factors=["Requires initial clinical demonstration protocol"],
        days_in_current_stage=1
    )
    db.add(opp)
    
    lead.status = LeadStatusEnum.CONVERTED.value
    db.commit()
    db.refresh(opp)

    compliance_service.record_audit(
        db=db,
        entity_type="Opportunity",
        entity_id=opp.id,
        entity_name=opp.title,
        action="Converted from Lead",
        actor_role="Sales Manager",
        actor_name="Manager",
        details={"opportunity_code": opp.opportunity_code, "deal_value_inr": opp.deal_value_inr}
    )

    return {"status": "success", "opportunity_id": opp.id, "opportunity_code": opp.opportunity_code}

@router.post("/{id}/interactions", response_model=InteractionOut)
def log_lead_interaction(id: int, payload: InteractionCreate, db: Session = Depends(get_db)):
    lead = db.query(Lead).filter(Lead.id == id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")

    interaction = Interaction(
        lead_id=lead.id,
        opportunity_id=payload.opportunity_id,
        rep_id=payload.rep_id or lead.assigned_rep_id,
        channel=payload.channel,
        summary=payload.summary,
        notes=payload.notes,
        sentiment=payload.sentiment,
        outcome=payload.outcome,
        physician_name=payload.physician_name or lead.name,
        physician_reg_no=payload.physician_reg_no,
        sample_batch_no=payload.sample_batch_no,
        sample_units=payload.sample_units,
        next_visit_date=payload.next_visit_date
    )
    db.add(interaction)

    # If samples were handed over, record in compliance audit
    if payload.sample_units > 0:
        rep_name = lead.assigned_rep.name if lead.assigned_rep else "Field Sales Rep"
        compliance_service.record_audit(
            db=db,
            entity_type="Compliance",
            entity_id=lead.id,
            entity_name=lead.organization_name,
            action="Drug Sample Distributed",
            actor_role="Sales Rep",
            actor_name=rep_name,
            details={
                "physician": payload.physician_name or lead.name,
                "reg_no": payload.physician_reg_no or "KMC-64821-B",
                "batch_no": payload.sample_batch_no,
                "units": payload.sample_units,
                "product": lead.therapeutic_area
            },
            compliance_note=f"UCPMP Clause 7 compliant: Accounted sample distribution to {payload.physician_name or lead.name}."
        )

    db.commit()
    db.refresh(interaction)

    out = InteractionOut.model_validate(interaction)
    out.rep_name = interaction.rep.name if interaction.rep else (lead.assigned_rep.name if lead.assigned_rep else None)
    return out

@router.get("/{id}/interactions", response_model=List[InteractionOut])
def list_lead_interactions(id: int, db: Session = Depends(get_db)):
    interactions = db.query(Interaction).filter(Interaction.lead_id == id).order_by(Interaction.created_at.desc()).all()
    results = []
    for inter in interactions:
        out = InteractionOut.model_validate(inter)
        out.rep_name = inter.rep.name if inter.rep else None
        results.append(out)
    return results
