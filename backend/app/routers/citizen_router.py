from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, CitizenProfile, ConsentRecord
from app.schemas import CitizenProfileUpdate, CitizenProfileOut, ConsentRequest
from app.auth import get_current_user, get_current_user_optional, get_or_create_guest_user
from app.seva_passport import SevaPassportManager

router = APIRouter(prefix="/api/citizen", tags=["Citizen Profile & Passport"])

@router.get("/profile")
def get_profile(
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    active_user = current_user or get_or_create_guest_user(db)
    profile = active_user.profile
    if not profile:
        profile = CitizenProfile(
            user_id=active_user.id,
            full_name=active_user.username,
            preferred_language="en",
            state="Karnataka"
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)

    return {
        "id": profile.id,
        "user_id": profile.user_id,
        "full_name": profile.full_name,
        "preferred_language": profile.preferred_language,
        "state": profile.state,
        "district": profile.district,
        "taluk": profile.taluk,
        "age": profile.age,
        "gender": profile.gender,
        "occupation": profile.occupation,
        "caste_category": profile.caste_category,
        "annual_income": profile.annual_income,
        "land_holding_acres": profile.land_holding_acres,
        "has_disability": profile.has_disability,
        "is_student": profile.is_student,
        "education_level": profile.education_level,
        "ration_card_type": profile.ration_card_type,
        "seva_passport_enabled": profile.seva_passport_enabled
    }

@router.put("/profile")
def update_profile(
    updates: CitizenProfileUpdate,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    active_user = current_user or get_or_create_guest_user(db)
    profile = active_user.profile
    if not profile:
        profile = CitizenProfile(user_id=active_user.id, full_name=active_user.username)
        db.add(profile)

    update_data = updates.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(profile, field, value)

    db.commit()
    db.refresh(profile)
    return {"message": "Citizen profile successfully updated", "profile": profile}

@router.get("/passport")
def get_passport(
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    """
    Retrieve citizen's Seva Passport: stored documents, masked previews, and active consents.
    Synchronizes with verified OCR extraction data automatically.
    """
    active_user = current_user or get_or_create_guest_user(db)
    return SevaPassportManager.get_passport_summary(active_user, db)

@router.post("/consent")
def grant_consent(
    consent_req: ConsentRequest,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    """
    Record explicit citizen consent for document storage, reuse, or eligibility evaluation.
    """
    active_user = current_user or get_or_create_guest_user(db)
    record = SevaPassportManager.record_consent(
        user=active_user,
        data_scope=consent_req.data_scope,
        purpose=consent_req.purpose,
        granted=consent_req.granted,
        db=db
    )
    return {"message": "Consent recorded successfully", "consent_id": record.id, "granted": record.granted}
