from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

class OpportunityCreate(BaseModel):
    lead_id: int
    title: str
    therapeutic_area: str
    product_lines: List[str] = []
    deal_value_inr: float
    stage: str = "Qualification"
    assigned_rep_id: Optional[int] = None
    expected_close_date: Optional[datetime] = None

class OpportunityStageUpdate(BaseModel):
    stage: str
    notes: Optional[str] = None
    actor_role: str = "Sales Rep"
    actor_name: str = "Representative"

class OpportunityOut(BaseModel):
    id: int
    opportunity_code: str
    lead_id: int
    assigned_rep_id: Optional[int] = None
    assigned_rep_name: Optional[str] = None
    lead_organization: Optional[str] = None
    lead_name: Optional[str] = None
    lead_territory: Optional[str] = None
    title: str
    therapeutic_area: str
    product_lines: List[str] = []
    deal_value_inr: float
    stage: str
    conversion_probability_pct: float
    expected_close_date: Optional[datetime] = None
    days_in_current_stage: int
    is_stalled: bool
    stalled_reason: Optional[str] = None
    risk_level: str
    risk_factors: List[str] = []
    next_best_action: Dict[str, Any] = {}
    executive_summary: Optional[str] = None
    meeting_prep_brief: Optional[str] = None
    recommended_pitch: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class CopilotChatRequest(BaseModel):
    query: str
    lead_id: Optional[int] = None
    opportunity_id: Optional[int] = None
    context: Optional[str] = None

class CopilotChatResponse(BaseModel):
    query: str
    response: str
    source: str # "GenAI Model" or "Clinical Rules Engine"
