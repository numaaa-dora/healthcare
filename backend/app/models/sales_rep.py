from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Text, Boolean, Float, DateTime, JSON
)
from sqlalchemy.orm import relationship
from app.database import Base

class SalesRepresentative(Base):
    __tablename__ = "sales_representatives"

    id = Column(Integer, primary_key=True, index=True)
    rep_code = Column(String(50), unique=True, index=True)
    name = Column(String(120), nullable=False)
    email = Column(String(150), unique=True, nullable=False)
    phone = Column(String(50), nullable=False)
    
    # Coverage & Specialization
    territory = Column(String(100), nullable=False, index=True) # Primary territory e.g. Bengaluru Urban
    secondary_territories = Column(JSON, default=list) # e.g. ["Mysuru", "Mangaluru"]
    primary_specialty = Column(String(100), nullable=False) # e.g. Oncology, Cardiology, Diagnostics, Vaccines
    secondary_specialties = Column(JSON, default=list)
    customer_segments = Column(JSON, default=list) # e.g. ["Hospitals", "Research Institutes"]
    
    # Capacity & Performance
    max_lead_capacity = Column(Integer, default=15)
    current_active_leads = Column(Integer, default=0)
    availability_status = Column(String(30), default="Available") # Available, Busy, On Leave
    win_rate_pct = Column(Float, default=58.0)
    quota_attainment_pct = Column(Float, default=92.0)
    avg_response_hours = Column(Float, default=4.2)
    
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    leads = relationship("Lead", back_populates="assigned_rep")
    opportunities = relationship("Opportunity", back_populates="assigned_rep")
