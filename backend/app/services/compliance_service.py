from datetime import datetime
from typing import Dict, Any, Optional
from sqlalchemy.orm import Session
from app.models.lead import Lead
from app.models.audit_log import AuditLog
from app.models.notification import Notification

class ComplianceService:
    """
    Manages pharma regulatory compliance adhering to the Uniform Code for
    Pharmaceuticals Marketing Practices (UCPMP) and Indian D&C regulations:
    - Consent opt-in verification
    - Promotional vs Scientific communication permissions
    - Immutable audit trail generation
    - Compliance flags and warnings
    """

    @staticmethod
    def verify_communication_permission(lead: Lead, communication_channel: str, is_promotional: bool = False) -> Dict[str, Any]:
        """
        Validates if communication is allowed for this HCP or institutional lead.
        """
        if not lead.consent_opt_in:
            return {
                "allowed": False,
                "reason": "Consent revoked or not granted. UCPMP requires explicit opt-in for HCP communications.",
                "restriction_type": "NO_CONSENT"
            }

        if is_promotional and not lead.promotional_allowed:
            return {
                "allowed": False,
                "reason": "Promotional communication restricted. Permitted for non-promotional medical science/product monographs only.",
                "restriction_type": "SCIENTIFIC_ONLY"
            }

        return {
            "allowed": True,
            "reason": "Compliant with UCPMP standards and consent registry.",
            "restriction_type": "NONE"
        }

    @staticmethod
    def record_audit(
        db: Session,
        entity_type: str,
        entity_id: Optional[int],
        entity_name: Optional[str],
        action: str,
        actor_role: str,
        actor_name: str,
        details: Dict[str, Any],
        compliance_note: Optional[str] = None
    ) -> AuditLog:
        audit = AuditLog(
            entity_type=entity_type,
            entity_id=entity_id,
            entity_name=entity_name,
            action=action,
            actor_role=actor_role,
            actor_name=actor_name,
            details=details,
            compliance_note=compliance_note or "Compliant with operational lead governance.",
            timestamp=datetime.utcnow()
        )
        db.add(audit)
        db.commit()
        db.refresh(audit)
        return audit

    @staticmethod
    def create_notification(
        db: Session,
        title: str,
        message: str,
        notification_type: str,
        recipient_role: str = "All",
        recipient_id: Optional[int] = None,
        related_lead_id: Optional[int] = None,
        related_opp_id: Optional[int] = None
    ) -> Notification:
        notif = Notification(
            title=title,
            message=message,
            notification_type=notification_type,
            recipient_role=recipient_role,
            recipient_id=recipient_id,
            related_lead_id=related_lead_id,
            related_opp_id=related_opp_id
        )
        db.add(notif)
        db.commit()
        db.refresh(notif)
        return notif

compliance_service = ComplianceService()
