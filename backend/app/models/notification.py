from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime
from app.database import Base

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(150), nullable=False)
    message = Column(Text, nullable=False)
    notification_type = Column(String(50), nullable=False) # assignment, stalled_alert, high_priority_lead, compliance_flag
    recipient_role = Column(String(50), default="All") # Sales Rep, Sales Manager, Compliance Officer, All
    recipient_id = Column(Integer, nullable=True)
    is_read = Column(Boolean, default=False)
    related_lead_id = Column(Integer, nullable=True)
    related_opp_id = Column(Integer, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
