from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.lead import Lead
from app.models.sales_rep import SalesRepresentative
from app.schemas.sales_rep import SalesRepOut, RepRecommendationOut, AssignmentRequest
from app.services.assignment_engine import assignment_engine

router = APIRouter(prefix="/assignment", tags=["Assignment"])

@router.get("/representatives", response_model=List[SalesRepOut])
def list_representatives(territory: Optional[str] = None, specialty: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(SalesRepresentative).filter(SalesRepresentative.is_active == True)
    if territory and territory != "All":
        query = query.filter(SalesRepresentative.territory == territory)
    if specialty and specialty != "All":
        query = query.filter(SalesRepresentative.primary_specialty == specialty)
    return query.all()

@router.get("/recommendations/{lead_id}", response_model=List[RepRecommendationOut])
def get_recommendations_for_lead(lead_id: int, db: Session = Depends(get_db)):
    lead = db.query(Lead).filter(Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    recommendations = assignment_engine.rank_representatives(db, lead)
    return recommendations

@router.post("/{lead_id}/assign")
def assign_representative(lead_id: int, payload: AssignmentRequest, db: Session = Depends(get_db)):
    lead = db.query(Lead).filter(Lead.id == lead_id).first()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    result = assignment_engine.assign_lead(
        db=db,
        lead=lead,
        representative_id=payload.representative_id,
        assigned_by_role=payload.assigned_by_role,
        assigned_by_name=payload.assigned_by_name
    )
    return result
