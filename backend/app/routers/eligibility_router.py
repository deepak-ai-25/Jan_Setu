from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import SchemeRecord, User, DocumentRecord
from app.schemas import EligibilityCheckRequest, EligibilityCheckResponse
from app.auth import get_current_user_optional
from app.eligibility_engine import DeterministicEligibilityEngine

router = APIRouter(prefix="/api/eligibility", tags=["Eligibility Engine"])

@router.post("/check", response_model=EligibilityCheckResponse)
def check_eligibility(
    req: EligibilityCheckRequest,
    current_user: User = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    """
    Run deterministic rules engine to evaluate citizen eligibility.
    """
    if req.scheme_id:
        scheme = db.query(SchemeRecord).filter(SchemeRecord.id == req.scheme_id).first()
    elif req.scheme_slug:
        scheme = db.query(SchemeRecord).filter(SchemeRecord.slug == req.scheme_slug).first()
    else:
        raise HTTPException(status_code=400, detail="Must provide scheme_id or scheme_slug.")

    if not scheme or not scheme.rules:
        raise HTTPException(status_code=404, detail="Scheme record or eligibility rules not found.")

    # Gather profile data
    profile_data = {}
    available_doc_types = []

    if current_user:
        if current_user.profile:
            profile_data = {
                "state": current_user.profile.state,
                "district": current_user.profile.district,
                "age": current_user.profile.age,
                "gender": current_user.profile.gender,
                "annual_income": current_user.profile.annual_income,
                "caste_category": current_user.profile.caste_category,
                "occupation": current_user.profile.occupation,
                "is_student": current_user.profile.is_student,
                "land_holding_acres": current_user.profile.land_holding_acres,
                "has_disability": current_user.profile.has_disability
            }
        # Gather documents from Seva Passport
        docs = db.query(DocumentRecord).filter(DocumentRecord.user_id == current_user.id).all()
        available_doc_types = [d.document_type for d in docs]

    # Apply any overrides from request form
    if req.profile_override:
        profile_data.update(req.profile_override)
        if "available_documents" in req.profile_override:
            available_doc_types = req.profile_override["available_documents"]

    result = DeterministicEligibilityEngine.evaluate(
        scheme=scheme,
        rule=scheme.rules,
        profile_data=profile_data,
        available_doc_types=available_doc_types
    )

    return result.to_dict()
