from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any

class SalesRepOut(BaseModel):
    id: int
    rep_code: str
    name: str
    email: str
    phone: str
    territory: str
    secondary_territories: List[str]
    primary_specialty: str
    secondary_specialties: List[str]
    customer_segments: List[str]
    max_lead_capacity: int
    current_active_leads: int
    availability_status: str
    win_rate_pct: float
    quota_attainment_pct: float
    avg_response_hours: float
    is_active: bool

    class Config:
        from_attributes = True

class RepRecommendationOut(BaseModel):
    representative_id: int
    rep_code: str
    name: str
    email: str
    phone: str
    territory: str
    primary_specialty: str
    match_score: float
    availability_status: str
    current_active_leads: int
    max_lead_capacity: int
    win_rate_pct: float
    badges: List[str]
    score_breakdown: Dict[str, float]
    recommendation_reason: str

class AssignmentRequest(BaseModel):
    representative_id: int
    assigned_by_role: str = "Sales Manager"
    assigned_by_name: str = "Manager"
    notes: Optional[str] = None
