import enum
from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Text, Boolean, Float, DateTime, ForeignKey, JSON, Enum
)
from sqlalchemy.orm import relationship
from app.database import Base

class OrgTypeEnum(str, enum.Enum):
    HOSPITAL = "Hospital"
    CLINIC = "Clinic"
    DIAGNOSTIC_LAB = "Diagnostic Lab"
    PHARMACY = "Pharmacy"
    DISTRIBUTOR = "Distributor"
    RESEARCH_INSTITUTE = "Research Institute"
    HEALTHCARE_ORG = "Healthcare Organization"

class LeadStatusEnum(str, enum.Enum):
    NEW = "New"
    ENRICHED = "Enriched"
    QUALIFIED = "Qualified"
    DISQUALIFIED = "Disqualified"
    ASSIGNED = "Assigned"
    CONVERTED = "Converted"
    STALLED = "Stalled"

class QualificationTierEnum(str, enum.Enum):
    HOT = "Hot"
    WARM = "Warm"
    COLD = "Cold"

class Lead(Base):
    __tablename__ = "leads"

    id = Column(Integer, primary_key=True, index=True)
    lead_code = Column(String(50), unique=True, index=True)
    name = Column(String(150), nullable=False, index=True)
    designation = Column(String(120), nullable=True)
    organization_name = Column(String(200), nullable=False, index=True)
    org_type = Column(String(50), nullable=False, default=OrgTypeEnum.HOSPITAL.value)
    department = Column(String(100), nullable=True) # e.g. Medical Oncology, Cardiac Surgery, Pathology
    therapeutic_area = Column(String(100), nullable=False) # e.g. Oncology, Cardiology, Diagnostics, Vaccines, Nephrology
    email = Column(String(150), nullable=True, index=True)
    phone = Column(String(50), nullable=True, index=True)
    city = Column(String(100), nullable=False)
    state = Column(String(100), nullable=False)
    territory = Column(String(100), nullable=False, index=True) # e.g. Bengaluru Urban, Mumbai Metro, Delhi NCR, Hyderabad
    lead_source = Column(String(80), nullable=False) # Web Form, Conference/Event, Campaign, Field Team, Distributor, Inbound Inquiry
    source_campaign = Column(String(120), nullable=True)
    inquiry_text = Column(Text, nullable=True)
    
    # Financial & Intent
    estimated_value_inr = Column(Float, default=0.0)
    purchase_intent = Column(String(50), default="Product Inquiry") # Demo Request, Quotation Request, Product Inquiry, Tender/RFP
    purchase_timeline_months = Column(Integer, default=3)
    engagement_level = Column(String(50), default="Medium") # High, Medium, Low
    
    # Compliance & Consent
    consent_opt_in = Column(Boolean, default=True)
    promotional_allowed = Column(Boolean, default=True) # UCPMP compliance check
    consent_recorded_at = Column(DateTime, default=datetime.utcnow)
    
    # Scoring & Classification
    qualification_score = Column(Float, default=0.0) # 0 to 100
    ml_conversion_score = Column(Float, default=0.0) # 0 to 100 probability
    qualification_tier = Column(String(20), default=QualificationTierEnum.COLD.value)
    score_breakdown = Column(JSON, default=dict) # XAI features & weights
    status = Column(String(50), default=LeadStatusEnum.NEW.value)
    
    # Assignment
    assigned_rep_id = Column(Integer, ForeignKey("sales_representatives.id"), nullable=True)
    assignment_notes = Column(Text, nullable=True)
    assigned_at = Column(DateTime, nullable=True)
    
    # Deduplication
    is_duplicate = Column(Boolean, default=False)
    duplicate_of_id = Column(Integer, ForeignKey("leads.id"), nullable=True)
    duplicate_confidence = Column(Float, default=0.0)
    duplicate_reason = Column(String(255), nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    assigned_rep = relationship("SalesRepresentative", back_populates="leads", foreign_keys=[assigned_rep_id])
    opportunities = relationship("Opportunity", back_populates="lead", cascade="all, delete-orphan")
    interactions = relationship("Interaction", back_populates="lead", cascade="all, delete-orphan")
