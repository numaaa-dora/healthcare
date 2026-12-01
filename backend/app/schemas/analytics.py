from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from datetime import datetime

class KPIStats(BaseModel):
    total_leads: int
    qualified_leads: int
    unqualified_leads: int
    high_priority_hot_leads: int
    leads_pending_assignment: int
    avg_assignment_time_hours: float
    total_opportunities: int
    expected_pipeline_value_inr: float
    pipeline_value_lakhs: float
    pipeline_value_crores: float
    overall_conversion_rate_pct: float
    stalled_opportunities_count: int
    active_reps_count: int

class TherapeuticBreakdown(BaseModel):
    name: str
    leads_count: int
    pipeline_value_inr: float
    conversion_rate: float

class TerritoryBreakdown(BaseModel):
    territory: str
    leads_count: int
    pipeline_value_inr: float
    win_rate: float

class StageFunnel(BaseModel):
    stage: str
    count: int
    value_inr: float

class SourceEffectiveness(BaseModel):
    source: str
    lead_count: int
    qualification_rate_pct: float
    avg_score: float

class RepWorkload(BaseModel):
    id: int
    name: str
    territory: str
    active_leads: int
    capacity: int
    utilization_pct: float
    status: str
    win_rate_pct: float

class DashboardAnalyticsOut(BaseModel):
    kpis: KPIStats
    stages: List[StageFunnel]
    therapeutic_distribution: List[TherapeuticBreakdown]
    territory_performance: List[TerritoryBreakdown]
    lead_sources: List[SourceEffectiveness]
    rep_workloads: List[RepWorkload]
