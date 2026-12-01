from pydantic import BaseModel
from typing import Optional, Dict, Any
from datetime import datetime

class AuditLogCreate(BaseModel):
    entity_type: str
    entity_id: Optional[int] = None
    entity_name: Optional[str] = None
    action: str
    actor_role: str
    actor_name: str
    details: Optional[Dict[str, Any]] = None
    compliance_note: Optional[str] = None

class AuditLogOut(BaseModel):
    id: int
    entity_type: str
    entity_id: Optional[int] = None
    entity_name: Optional[str] = None
    action: str
    actor_role: str
    actor_name: str
    details: Dict[str, Any]
    compliance_note: Optional[str] = None
    timestamp: datetime

    class Config:
        from_attributes = True

class NotificationOut(BaseModel):
    id: int
    title: str
    message: str
    notification_type: str
    recipient_role: str
    recipient_id: Optional[int] = None
    is_read: bool
    related_lead_id: Optional[int] = None
    related_opp_id: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True
