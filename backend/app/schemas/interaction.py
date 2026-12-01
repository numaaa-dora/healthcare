from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime

class InteractionCreate(BaseModel):
    lead_id: int
    opportunity_id: Optional[int] = None
    rep_id: Optional[int] = None
    channel: str = Field("In-Person Detailing", example="In-Person Detailing") # In-Person Detailing, Scientific Discussion, CME / Webinar, Hospital Formulary Presentation, WhatsApp Follow-up
    summary: str = Field(..., example="Product monograph review with Head of Medical Oncology")
    notes: Optional[str] = None
    sentiment: str = Field("Positive", example="Positive") # Positive, Neutral, Hesitant
    outcome: Optional[str] = "Next detailing visit requested"
    
    # Field Sales & Sampling specifics
    physician_name: Optional[str] = None
    physician_reg_no: Optional[str] = None # MCI / State Medical Council Registration No.
    sample_batch_no: Optional[str] = None # Drug / Kit Sample Batch for UCPMP Clause 7 compliance
    sample_units: int = 0
    next_visit_date: Optional[datetime] = None

class InteractionOut(BaseModel):
    id: int
    lead_id: int
    opportunity_id: Optional[int] = None
    rep_id: Optional[int] = None
    rep_name: Optional[str] = None
    channel: str
    summary: str
    notes: Optional[str] = None
    sentiment: str
    outcome: Optional[str] = None
    physician_name: Optional[str] = None
    physician_reg_no: Optional[str] = None
    sample_batch_no: Optional[str] = None
    sample_units: int = 0
    next_visit_date: Optional[datetime] = None
    created_at: datetime

    class Config:
        from_attributes = True
