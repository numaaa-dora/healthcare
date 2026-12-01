import enum
from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Text, Boolean, Float, DateTime, ForeignKey, JSON
)
from sqlalchemy.orm import relationship
from app.database import Base

class OpportunityStageEnum(str, enum.Enum):
    QUALIFICATION = "Qualification"
    SCIENTIFIC_ENGAGEMENT = "Scientific Engagement"
    PRODUCT_EVALUATION = "Product Evaluation / Trial"
    COMMERCIAL_PROPOSAL = "Commercial Proposal"
    CONTRACT_PROCUREMENT = "Contract / Procurement"
    CLOSED_WON = "Closed Won"
    CLOSED_LOST = "Closed Lost"

class Opportunity(Base):
    __tablename__ = "opportunities"

    id = Column(Integer, primary_key=True, index=True)
    opportunity_code = Column(String(50), unique=True, index=True)
    lead_id = Column(Integer, ForeignKey("leads.id"), nullable=False, index=True)
    assigned_rep_id = Column(Integer, ForeignKey("sales_representatives.id"), nullable=True)
    
    title = Column(String(200), nullable=False)
    therapeutic_area = Column(String(100), nullable=False)
    product_lines = Column(JSON, default=list) # e.g. ["Targeted Oncology Biologics", "Companion Diagnostic Kits"]
    deal_value_inr = Column(Float, nullable=False, default=0.0)
    stage = Column(String(60), default=OpportunityStageEnum.QUALIFICATION.value, index=True)
    
    # ML & Conversion Predictions
    conversion_probability_pct = Column(Float, default=50.0) # 0 to 100
    expected_close_date = Column(DateTime, nullable=True)
    
    # Pipeline Health & Stalling Detection
    days_in_current_stage = Column(Integer, default=0)
    is_stalled = Column(Boolean, default=False)
    stalled_reason = Column(String(255), nullable=True)
    risk_level = Column(String(30), default="Low") # Low, Medium, High
    risk_factors = Column(JSON, default=list) # List of risk strings
    
    # Next Best Action (NBA)
    next_best_action = Column(JSON, default=dict) # {"action": ..., "channel": ..., "timeline": ..., "rationale": ...}
    
    # Clinical & Procurement Briefs
    executive_summary = Column(Text, nullable=True)
    meeting_prep_brief = Column(Text, nullable=True)
    recommended_pitch = Column(Text, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    lead = relationship("Lead", back_populates="opportunities")
    assigned_rep = relationship("SalesRepresentative", back_populates="opportunities")
    interactions = relationship("Interaction", back_populates="opportunity", cascade="all, delete-orphan")
