from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session
from app.models.lead import Lead
from app.models.sales_rep import SalesRepresentative
from app.models.notification import Notification
from app.models.audit_log import AuditLog

class SmartAssignmentEngine:
    """
    Ranks sales representatives for incoming leads using multi-attribute utility theory:
    - Territory & geographic proximity (30 pts)
    - Therapeutic & clinical specialization (25 pts)
    - Customer segment expertise (15 pts)
    - Workload & availability (15 pts)
    - Historical win rate & quota performance (15 pts)
    """

    @staticmethod
    def rank_representatives(db: Session, lead: Lead) -> List[Dict[str, Any]]:
        reps = db.query(SalesRepresentative).filter(SalesRepresentative.is_active == True).all()
        ranked = []

        lead_territory = (lead.territory or "").strip().lower()
        lead_therapeutic = (lead.therapeutic_area or "").strip().lower()
        lead_org_type = (lead.org_type or "").strip().lower()

        for rep in reps:
            score = 0.0
            badges: List[str] = []
            breakdown = {}

            # 1. Territory Proximity (Max 30)
            rep_terr = (rep.territory or "").strip().lower()
            secondary_terrs = [t.strip().lower() for t in (rep.secondary_territories or [])]

            if rep_terr == lead_territory:
                terr_score = 30.0
                badges.append(f"Primary Territory Match ({rep.territory})")
            elif lead_territory in secondary_terrs:
                terr_score = 20.0
                badges.append(f"Secondary Territory Match ({lead.territory})")
            elif "metro" in lead_territory and "metro" in rep_terr:
                terr_score = 12.0
                badges.append("Adjacent Metro Coverage")
            else:
                terr_score = 5.0

            score += terr_score
            breakdown["territory_score"] = terr_score

            # 2. Therapeutic Specialization (Max 25)
            rep_primary = (rep.primary_specialty or "").strip().lower()
            rep_secondaries = [s.strip().lower() for s in (rep.secondary_specialties or [])]

            if rep_primary == lead_therapeutic:
                spec_score = 25.0
                badges.append(f"Primary Specialist: {rep.primary_specialty}")
            elif lead_therapeutic in rep_secondaries:
                spec_score = 16.0
                badges.append(f"Secondary Focus: {lead.therapeutic_area}")
            else:
                spec_score = 6.0

            score += spec_score
            breakdown["specialization_score"] = spec_score

            # 3. Customer Segment Expertise (Max 15)
            rep_segments = [seg.strip().lower() for seg in (rep.customer_segments or [])]
            if lead_org_type in rep_segments or (lead_org_type == "hospital" and "hospitals" in rep_segments):
                seg_score = 15.0
                badges.append(f"Segment Expert: {lead.org_type}")
            elif any(s in lead_org_type for s in rep_segments):
                seg_score = 10.0
            else:
                seg_score = 5.0

            score += seg_score
            breakdown["segment_score"] = seg_score

            # 4. Workload & Availability (Max 15)
            avail_status = rep.availability_status or "Available"
            load_ratio = rep.current_active_leads / max(1, rep.max_lead_capacity)

            if avail_status == "On Leave":
                avail_score = 0.0
                badges.append("On Leave (Not Recommended)")
            elif avail_status == "Busy" or load_ratio >= 0.95:
                avail_score = 4.0
                badges.append(f"High Workload ({rep.current_active_leads}/{rep.max_lead_capacity})")
            elif load_ratio < 0.6:
                avail_score = 15.0
                badges.append(f"Optimal Capacity ({rep.current_active_leads}/{rep.max_lead_capacity})")
            else:
                avail_score = 10.0
                badges.append(f"Moderate Load ({rep.current_active_leads}/{rep.max_lead_capacity})")

            score += avail_score
            breakdown["availability_score"] = avail_score

            # 5. Performance & Win Rate (Max 15)
            win_rate = rep.win_rate_pct or 50.0
            quota = rep.quota_attainment_pct or 90.0

            perf_score = (win_rate / 100.0) * 8.0 + (min(quota, 120.0) / 120.0) * 7.0
            perf_score = round(min(15.0, perf_score), 1)
            score += perf_score
            breakdown["performance_score"] = perf_score

            if win_rate >= 65.0:
                badges.append(f"{int(win_rate)}% Win Rate")

            total_score = round(min(99.0, max(10.0, score)), 1)

            ranked.append({
                "representative_id": rep.id,
                "rep_code": rep.rep_code,
                "name": rep.name,
                "email": rep.email,
                "phone": rep.phone,
                "territory": rep.territory,
                "primary_specialty": rep.primary_specialty,
                "match_score": total_score,
                "availability_status": rep.availability_status,
                "current_active_leads": rep.current_active_leads,
                "max_lead_capacity": rep.max_lead_capacity,
                "win_rate_pct": rep.win_rate_pct,
                "badges": badges,
                "score_breakdown": breakdown,
                "recommendation_reason": " • ".join(badges[:3])
            })

        ranked.sort(key=lambda r: r["match_score"], reverse=True)
        return ranked

    @staticmethod
    def assign_lead(
        db: Session,
        lead: Lead,
        representative_id: int,
        assigned_by_role: str = "Sales Manager",
        assigned_by_name: str = "Manager"
    ) -> Dict[str, Any]:
        rep = db.query(SalesRepresentative).filter(SalesRepresentative.id == representative_id).first()
        if not rep:
            raise ValueError("Sales representative not found")

        old_rep_id = lead.assigned_rep_id
        lead.assigned_rep_id = rep.id
        lead.status = "Assigned"
        rep.current_active_leads += 1

        # Create notification for the rep
        notification = Notification(
            title=f"New Lead Assigned: {lead.organization_name}",
            message=f"Lead {lead.lead_code} ({lead.therapeutic_area} - {lead.qualification_tier}) assigned to you in {lead.territory}.",
            notification_type="assignment",
            recipient_role="Sales Rep",
            recipient_id=rep.id,
            related_lead_id=lead.id
        )
        db.add(notification)

        # Audit log
        audit = AuditLog(
            entity_type="Lead",
            entity_id=lead.id,
            entity_name=lead.organization_name,
            action="Assigned" if not old_rep_id else "Reassigned",
            actor_role=assigned_by_role,
            actor_name=assigned_by_name,
            details={
                "lead_code": lead.lead_code,
                "assigned_rep_id": rep.id,
                "assigned_rep_name": rep.name,
                "territory": lead.territory,
                "therapeutic_area": lead.therapeutic_area
            },
            compliance_note="Lead assignment complies with territorial and specialization routing rules."
        )
        db.add(audit)
        db.commit()

        return {
            "success": True,
            "lead_id": lead.id,
            "assigned_rep_id": rep.id,
            "assigned_rep_name": rep.name,
            "rep_code": rep.rep_code
        }

assignment_engine = SmartAssignmentEngine()
