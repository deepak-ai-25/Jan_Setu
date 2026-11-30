from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, GrievanceRecord
from app.schemas import GrievanceDraftRequest, GrievanceSubmitRequest
from app.auth import get_current_user
from app.grievance_service import GrievanceIntelligence

router = APIRouter(prefix="/api/grievances", tags=["Grievance Intelligence"])

@router.post("/draft")
def draft_grievance(
    req: GrievanceDraftRequest,
    current_user: User = Depends(get_current_user)
):
    """
    Generate a structured, formal public grievance from voice or text input.
    """
    citizen_name = current_user.profile.full_name if current_user.profile else current_user.username
    draft = GrievanceIntelligence.draft_structured_complaint(
        citizen_statement=req.citizen_statement,
        department=req.department,
        location=req.location,
        incident_date=req.incident_date,
        relief_sought=req.relief_sought,
        citizen_name=citizen_name
    )
    return draft

@router.post("/submit")
def submit_grievance(
    payload: GrievanceSubmitRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Submit and generate tracking reference in demo mode.
    """
    record = GrievanceIntelligence.submit_and_track(
        user=current_user,
        data=payload.dict(),
        db=db
    )
    return GrievanceIntelligence.format_grievance_out(record)

@router.get("")
def list_citizen_grievances(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    grievances = db.query(GrievanceRecord).filter(
        GrievanceRecord.user_id == current_user.id
    ).order_by(GrievanceRecord.created_at.desc()).all()

    return [GrievanceIntelligence.format_grievance_out(g) for g in grievances]

@router.get("/track/{tracking_ref}")
def track_grievance(tracking_ref: str, db: Session = Depends(get_db)):
    grv = db.query(GrievanceRecord).filter(GrievanceRecord.tracking_ref == tracking_ref).first()
    if not grv:
        raise HTTPException(
            status_code=404,
            detail=f"No grievance found with reference '{tracking_ref}'. Note: Real government tracking requires state portal."
        )

    return GrievanceIntelligence.format_grievance_out(grv)
