from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime, JSON
from app.database import Base

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    entity_type = Column(String(50), nullable=False, index=True) # Lead, Opportunity, SalesRepresentative, Compliance
    entity_id = Column(Integer, nullable=True, index=True)
    entity_name = Column(String(150), nullable=True)
    action = Column(String(80), nullable=False, index=True) # Captured, Enriched, Scored, Assigned, Reassigned, Stage Changed, Consent Updated, Deduplicated
    actor_role = Column(String(50), nullable=False) # Sales Rep, Sales Manager, Compliance Officer, AI System
    actor_name = Column(String(100), nullable=False)
    details = Column(JSON, default=dict)
    compliance_note = Column(String(255), nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)
