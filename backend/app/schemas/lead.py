from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List, Dict, Any
from datetime import datetime

class LeadCreate(BaseModel):
    name: str = Field(..., example="Dr. Arvind Swaminathan")
    designation: Optional[str] = Field(None, example="Director of Oncology")
    organization_name: str = Field(..., example="Manipal Hospital Bengaluru")
    org_type: str = Field("Hospital", example="Hospital")
    department: Optional[str] = Field("Medical Oncology", example="Medical Oncology")
    therapeutic_area: str = Field("Oncology", example="Oncology")
    email: Optional[str] = Field(None, example="a.swami@manipalhospitals.com")
    phone: Optional[str] = Field(None, example="+91-9880123456")
    city: str = Field("Bengaluru", example="Bengaluru")
    state: str = Field("Karnataka", example="Karnataka")
    territory: str = Field("Bengaluru Urban", example="Bengaluru Urban")
    lead_source: str = Field("Web Form", example="Web Form")
    source_campaign: Optional[str] = None
    inquiry_text: Optional[str] = None
    estimated_value_inr: float = Field(2500000.0, example=2500000.0)
    purchase_intent: str = Field("Demo Request", example="Demo Request")
    purchase_timeline_months: int = Field(3, example=3)
    engagement_level: str = Field("High", example="High")
    consent_opt_in: bool = True
    promotional_allowed: bool = True

class LeadUpdate(BaseModel):
    name: Optional[str] = None
    designation: Optional[str] = None
    organization_name: Optional[str] = None
    org_type: Optional[str] = None
    department: Optional[str] = None
    therapeutic_area: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    territory: Optional[str] = None
    estimated_value_inr: Optional[float] = None
    purchase_intent: Optional[str] = None
    purchase_timeline_months: Optional[int] = None
    engagement_level: Optional[str] = None
    consent_opt_in: Optional[bool] = None
    promotional_allowed: Optional[bool] = None
    status: Optional[str] = None
    assigned_rep_id: Optional[int] = None

class LeadOut(BaseModel):
    id: int
    lead_code: str
    name: str
    designation: Optional[str] = None
    organization_name: str
    org_type: str
    department: Optional[str] = None
    therapeutic_area: str
    email: Optional[str] = None
    phone: Optional[str] = None
    city: str
    state: str
    territory: str
    lead_source: str
    source_campaign: Optional[str] = None
    inquiry_text: Optional[str] = None
    estimated_value_inr: float
    purchase_intent: str
    purchase_timeline_months: int
    engagement_level: str
    consent_opt_in: bool
    promotional_allowed: bool
    consent_recorded_at: Optional[datetime] = None
    qualification_score: float
    ml_conversion_score: float
    qualification_tier: str
    score_breakdown: Optional[Dict[str, Any]] = None
    status: str
    assigned_rep_id: Optional[int] = None
    assigned_rep_name: Optional[str] = None
    assignment_notes: Optional[str] = None
    assigned_at: Optional[datetime] = None
    is_duplicate: bool
    duplicate_of_id: Optional[int] = None
    duplicate_confidence: float
    duplicate_reason: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class TextParseRequest(BaseModel):
    raw_text: str

class DuplicateResolutionRequest(BaseModel):
    action: str = Field(..., example="merge") # "merge" or "flag_distinct"
    primary_lead_id: Optional[int] = None
