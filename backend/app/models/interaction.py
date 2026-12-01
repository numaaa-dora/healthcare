from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class Interaction(Base):
    __tablename__ = "interactions"

    id = Column(Integer, primary_key=True, index=True)
    lead_id = Column(Integer, ForeignKey("leads.id"), nullable=False, index=True)
    opportunity_id = Column(Integer, ForeignKey("opportunities.id"), nullable=True, index=True)
    rep_id = Column(Integer, ForeignKey("sales_representatives.id"), nullable=True)
    channel = Column(String(60), nullable=False) # In-Person Detailing, Scientific Discussion, Product Demo, Email, Phone, WhatsApp, Webinar
    summary = Column(String(200), nullable=False)
    notes = Column(Text, nullable=True)
    sentiment = Column(String(30), default="Positive") # Positive, Neutral, Hesitant
    outcome = Column(String(100), nullable=True)
    
    # Field Detailing & Sampling Compliance (UCPMP Clause 7)
    physician_name = Column(String(120), nullable=True)
    physician_reg_no = Column(String(60), nullable=True) # MCI / State Medical Council Registration No.
    sample_batch_no = Column(String(60), nullable=True) # Traceable Drug / Diagnostic evaluation batch
    sample_units = Column(Integer, default=0)
    next_visit_date = Column(DateTime, nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, index=True)

    lead = relationship("Lead", back_populates="interactions")
    opportunity = relationship("Opportunity", back_populates="interactions")
    rep = relationship("SalesRepresentative")
