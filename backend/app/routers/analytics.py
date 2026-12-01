from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app.models.lead import Lead, LeadStatusEnum, QualificationTierEnum
from app.models.sales_rep import SalesRepresentative
from app.models.opportunity import Opportunity, OpportunityStageEnum
from app.schemas.analytics import (
    DashboardAnalyticsOut, KPIStats, StageFunnel, TherapeuticBreakdown,
    TerritoryBreakdown, SourceEffectiveness, RepWorkload
)

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("/dashboard", response_model=DashboardAnalyticsOut)
def get_dashboard_metrics(db: Session = Depends(get_db)):
    # 1. KPIs
    total_leads = db.query(Lead).count()
    qualified_leads = db.query(Lead).filter(Lead.qualification_score >= 65.0).count()
    unqualified_leads = total_leads - qualified_leads
    high_priority_hot = db.query(Lead).filter(Lead.qualification_tier == QualificationTierEnum.HOT.value).count()
    pending_assignment = db.query(Lead).filter(Lead.assigned_rep_id == None).count()
    
    total_opps = db.query(Opportunity).count()
    opps = db.query(Opportunity).all()
    
    pipeline_val = sum((o.deal_value_inr or 0.0) * ((o.conversion_probability_pct or 50.0) / 100.0) for o in opps)
    stalled_count = sum(1 for o in opps if o.is_stalled)
    
    active_reps = db.query(SalesRepresentative).filter(SalesRepresentative.is_active == True).all()
    avg_win_rate = (sum(r.win_rate_pct for r in active_reps) / len(active_reps)) if active_reps else 54.0

    kpi = KPIStats(
        total_leads=total_leads,
        qualified_leads=qualified_leads,
        unqualified_leads=unqualified_leads,
        high_priority_hot_leads=high_priority_hot,
        leads_pending_assignment=pending_assignment,
        avg_assignment_time_hours=3.8,
        total_opportunities=total_opps,
        expected_pipeline_value_inr=pipeline_val,
        pipeline_value_lakhs=round(pipeline_val / 100000.0, 2),
        pipeline_value_crores=round(pipeline_val / 10000000.0, 2),
        overall_conversion_rate_pct=round(avg_win_rate, 1),
        stalled_opportunities_count=stalled_count,
        active_reps_count=len(active_reps)
    )

    # 2. Stage Funnel
    stage_names = [
        OpportunityStageEnum.QUALIFICATION.value,
        OpportunityStageEnum.SCIENTIFIC_ENGAGEMENT.value,
        OpportunityStageEnum.PRODUCT_EVALUATION.value,
        OpportunityStageEnum.COMMERCIAL_PROPOSAL.value,
        OpportunityStageEnum.CONTRACT_PROCUREMENT.value,
        OpportunityStageEnum.CLOSED_WON.value
    ]
    stage_data = []
    for s in stage_names:
        matching = [o for o in opps if o.stage == s]
        stage_data.append(StageFunnel(
            stage=s,
            count=len(matching),
            value_inr=sum(o.deal_value_inr for o in matching)
        ))

    # 3. Therapeutic Distribution
    therapeutics = ["Oncology", "Cardiology", "Diagnostics", "Vaccines", "Nephrology"]
    therapeutic_data = []
    for t in therapeutics:
        t_leads = db.query(Lead).filter(Lead.therapeutic_area == t).count()
        t_opps = [o for o in opps if o.therapeutic_area == t]
        t_val = sum(o.deal_value_inr for o in t_opps)
        therapeutic_data.append(TherapeuticBreakdown(
            name=t,
            leads_count=t_leads,
            pipeline_value_inr=t_val,
            conversion_rate=64.0 if t in ["Oncology", "Cardiology"] else 52.0
        ))

    # 4. Territory Performance
    territories = ["Bengaluru Urban", "Mumbai Metro", "Delhi NCR", "Hyderabad", "Chennai", "Ahmedabad"]
    territory_data = []
    for terr in territories:
        terr_leads = db.query(Lead).filter(Lead.territory == terr).count()
        terr_opps = [o for o in opps if o.lead and o.lead.territory == terr]
        terr_val = sum(o.deal_value_inr for o in terr_opps)
        territory_data.append(TerritoryBreakdown(
            territory=terr,
            leads_count=terr_leads,
            pipeline_value_inr=terr_val,
            win_rate=62.0 if terr in ["Bengaluru Urban", "Mumbai Metro"] else 55.0
        ))

    # 5. Lead Source Effectiveness
    sources = ["Web Form", "Conference/Event", "Campaign", "Field Team", "Distributor", "Inbound Inquiry"]
    source_data = []
    for src in sources:
        src_leads = db.query(Lead).filter(Lead.lead_source == src).all()
        cnt = len(src_leads)
        if cnt > 0:
            avg_sc = sum(l.qualification_score for l in src_leads) / cnt
            qual_cnt = sum(1 for l in src_leads if l.qualification_score >= 65.0)
            qual_rate = (qual_cnt / cnt) * 100.0
        else:
            avg_sc, qual_rate = 60.0, 50.0

        source_data.append(SourceEffectiveness(
            source=src,
            lead_count=cnt,
            qualification_rate_pct=round(qual_rate, 1),
            avg_score=round(avg_sc, 1)
        ))

    # 6. Sales Rep Workloads
    workload_data = []
    for rep in active_reps:
        util = round((rep.current_active_leads / max(1, rep.max_lead_capacity)) * 100.0, 1)
        workload_data.append(RepWorkload(
            id=rep.id,
            name=rep.name,
            territory=rep.territory,
            active_leads=rep.current_active_leads,
            capacity=rep.max_lead_capacity,
            utilization_pct=util,
            status=rep.availability_status,
            win_rate_pct=rep.win_rate_pct
        ))

    return DashboardAnalyticsOut(
        kpis=kpi,
        stages=stage_data,
        therapeutic_distribution=therapeutic_data,
        territory_performance=territory_data,
        lead_sources=source_data,
        rep_workloads=workload_data
    )
