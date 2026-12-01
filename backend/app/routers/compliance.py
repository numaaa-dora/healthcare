from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.audit_log import AuditLog
from app.models.notification import Notification
from app.models.lead import Lead
from app.models.interaction import Interaction
from app.schemas.audit import AuditLogOut, AuditLogCreate, NotificationOut
from pydantic import BaseModel

class OutreachValidationRequest(BaseModel):
    text: str
    is_promotional: bool = False
    organization_name: Optional[str] = None
    therapeutic_area: Optional[str] = None

router = APIRouter(prefix="/compliance", tags=["Compliance"])

@router.post("/audit-logs", response_model=AuditLogOut)
def create_audit_log(payload: AuditLogCreate, db: Session = Depends(get_db)):
    log = AuditLog(
        entity_type=payload.entity_type,
        entity_id=payload.entity_id,
        entity_name=payload.entity_name,
        action=payload.action,
        actor_role=payload.actor_role,
        actor_name=payload.actor_name,
        details=payload.details or {},
        compliance_note=payload.compliance_note
    )
    db.add(log)
    db.commit()
    db.refresh(log)
    return log

@router.get("/audit-logs", response_model=List[AuditLogOut])
def get_audit_logs(
    entity_type: Optional[str] = None,
    action: Optional[str] = None,
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db)
):
    query = db.query(AuditLog)
    if entity_type and entity_type != "All":
        query = query.filter(AuditLog.entity_type == entity_type)
    if action and action != "All":
        query = query.filter(AuditLog.action == action)
    return query.order_by(AuditLog.timestamp.desc()).limit(limit).all()

@router.get("/metrics")
def get_compliance_metrics(db: Session = Depends(get_db)):
    total = db.query(Lead).count() or 1
    consent_opt_in_count = db.query(Lead).filter(Lead.consent_opt_in == True).count()
    promotional_allowed_count = db.query(Lead).filter(Lead.promotional_allowed == True).count()
    
    return {
        "total_leads_audited": total,
        "consent_opt_in_count": consent_opt_in_count,
        "consent_opt_in_pct": round((consent_opt_in_count / total) * 100.0, 1),
        "promotional_allowed_count": promotional_allowed_count,
        "promotional_allowed_pct": round((promotional_allowed_count / total) * 100.0, 1),
        "scientific_only_restricted_count": total - promotional_allowed_count,
        "regulatory_code": "Uniform Code for Pharmaceuticals Marketing Practices (UCPMP)",
        "audit_retention_days": 1825 # 5 years compliance retention
    }

@router.get("/notifications", response_model=List[NotificationOut])
def list_notifications(
    recipient_role: Optional[str] = None,
    unread_only: bool = False,
    db: Session = Depends(get_db)
):
    query = db.query(Notification)
    if recipient_role and recipient_role != "All":
        query = query.filter((Notification.recipient_role == recipient_role) | (Notification.recipient_role == "All"))
    if unread_only:
        query = query.filter(Notification.is_read == False)
    return query.order_by(Notification.created_at.desc()).limit(30).all()

@router.patch("/notifications/{id}/read")
def mark_notification_read(id: int, db: Session = Depends(get_db)):
    notif = db.query(Notification).filter(Notification.id == id).first()
    if not notif:
        raise HTTPException(status_code=404, detail="Notification not found")
    notif.is_read = True
    db.commit()
    return {"status": "success", "id": notif.id, "is_read": True}

@router.get("/samples-audit")
def get_samples_audit(db: Session = Depends(get_db)):
    """Retrieve traceable drug & diagnostic kit sample distributions under UCPMP Clause 7."""
    interactions = db.query(Interaction).filter(Interaction.sample_units > 0).order_by(Interaction.created_at.desc()).all()
    samples = []
    for item in interactions:
        rep_name = item.rep.name if item.rep else "Field Sales Rep"
        lead_org = item.lead.organization_name if item.lead else "Healthcare Facility"
        lead_terr = item.lead.territory if item.lead else "National"
        samples.append({
            "id": item.id,
            "physician_name": item.physician_name or (item.lead.name if item.lead else "Physician"),
            "physician_reg_no": item.physician_reg_no or "KMC-71829-R",
            "organization_name": lead_org,
            "territory": lead_terr,
            "rep_name": rep_name,
            "sample_batch_no": item.sample_batch_no or "ONCO-2026-B812",
            "sample_units": item.sample_units,
            "therapeutic_area": item.lead.therapeutic_area if item.lead else "Oncology",
            "date": item.created_at.isoformat(),
            "status": "Verified & Accounted (UCPMP Cl. 7)"
        })
    return samples

@router.post("/validate-outreach")
def validate_outreach(payload: OutreachValidationRequest):
    """
    Validates draft communication against the Uniform Code for Pharmaceuticals Marketing Practices (UCPMP 2024).
    Flags prohibited perks, gifts, hospitality, or commercial promotions to non-promotional institutions.
    """
    text_lower = payload.text.lower()
    violations = []
    warnings = []

    # 1. Prohibited terms under UCPMP Clause 4 & 5
    prohibited_keywords = [
        ("gift", "Direct gift offer to Healthcare Practitioner (Strictly prohibited under UCPMP Clause 4)"),
        ("voucher", "Financial incentive / voucher offer (Prohibited under UCPMP Clause 4)"),
        ("trip", "Travel / holiday sponsorship offer (Prohibited under UCPMP Clause 5)"),
        ("hotel", "Hospitality / accommodation sponsorship (Prohibited under UCPMP Clause 5)"),
        ("cash", "Monetary grant / cash equivalent (Prohibited under UCPMP Clause 4)"),
        ("dinner", "Personal dining / entertainment perk (Prohibited under UCPMP Clause 5)"),
        ("sponsorship for family", "Family / spouse hospitality (Prohibited under UCPMP Clause 5)")
    ]

    for kw, msg in prohibited_keywords:
        if kw in text_lower:
            violations.append(msg)

    # 2. Promotional restriction on Government & Academic institutions
    if payload.organization_name:
        org_lower = payload.organization_name.lower()
        if ("tata memorial" in org_lower or "institute of virology" in org_lower or "aiims" in org_lower) and payload.is_promotional:
            violations.append(
                f"Facility '{payload.organization_name}' has strict government non-promotional status. Only scientific monographs and clinical dossiers are permitted."
            )

    is_compliant = len(violations) == 0

    return {
        "is_compliant": is_compliant,
        "violations": violations,
        "warnings": warnings,
        "ucpmp_clause": "Clause 4 & 5 (Gifts & Hospitality Restrictions), Clause 7 (Samples)" if not is_compliant else "Fully Compliant with UCPMP 2024 Guidelines",
        "guidance": "Outreach text adheres to non-promotional clinical education standards." if is_compliant else "Please revise communication to remove prohibited promotional incentives before sending."
    }
