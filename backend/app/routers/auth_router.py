from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, CitizenProfile
from app.schemas import UserRegister, UserLogin, TokenResponse
from app.auth import verify_password, get_password_hash, create_access_token, get_current_user

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

@router.post("/register", response_model=TokenResponse)
def register(user_data: UserRegister, db: Session = Depends(get_db)):
    # Normalize inputs for Name, Mobile Number, Password
    phone_num = user_data.mobile_number or user_data.phone or ""
    citizen_name = user_data.name or user_data.username or "Citizen"
    username = user_data.username or (phone_num if phone_num else citizen_name.lower().replace(" ", "_"))
    email = user_data.email or (f"{phone_num}@jansetu.in" if phone_num else f"{username}@jansetu.in")

    # Check if user already exists
    existing = db.query(User).filter(
        (User.username == username) | (User.email == email) | (User.phone == phone_num)
    ).first()
    if existing:
        # If user already registered with this mobile, log them in seamlessly
        if verify_password(user_data.password, existing.hashed_password):
            token = create_access_token(data={"sub": existing.username, "role": existing.role})
            return {
                "access_token": token,
                "token_type": "bearer",
                "user": {
                    "id": existing.id,
                    "username": existing.username,
                    "name": existing.profile.full_name if existing.profile else citizen_name,
                    "mobile_number": existing.phone,
                    "email": existing.email,
                    "role": existing.role,
                    "preferred_language": existing.profile.preferred_language if existing.profile else "en"
                }
            }
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Mobile number or account already exists with a different password."
        )

    new_user = User(
        username=username,
        email=email,
        phone=phone_num,
        hashed_password=get_password_hash(user_data.password),
        role=user_data.role or "citizen"
    )
    db.add(new_user)
    db.flush()

    # Create citizen profile
    profile = CitizenProfile(
        user_id=new_user.id,
        full_name=citizen_name,
        preferred_language=user_data.preferred_language or "en",
        state="Karnataka"
    )
    db.add(profile)
    db.commit()
    db.refresh(new_user)

    token = create_access_token(data={"sub": new_user.username, "role": new_user.role})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": new_user.id,
            "username": new_user.username,
            "name": profile.full_name,
            "mobile_number": new_user.phone,
            "email": new_user.email,
            "role": new_user.role,
            "preferred_language": profile.preferred_language
        }
    }

@router.post("/login", response_model=TokenResponse)
def login(login_data: UserLogin, db: Session = Depends(get_db)):
    identifier = login_data.mobile_number or login_data.username_or_email or login_data.name or ""
    
    user = db.query(User).filter(
        (User.phone == identifier) |
        (User.username == identifier) |
        (User.email == identifier)
    ).first()

    # If user not found and name + mobile provided, automatically register!
    if not user and login_data.name and login_data.mobile_number:
        return register(
            UserRegister(
                name=login_data.name,
                mobile_number=login_data.mobile_number,
                password=login_data.password
            ),
            db=db
        )

    if not user or not verify_password(login_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect Mobile Number / Name or Password."
        )

    token = create_access_token(data={"sub": user.username, "role": user.role})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "username": user.username,
            "name": user.profile.full_name if user.profile else user.username,
            "mobile_number": user.phone,
            "email": user.email,
            "role": user.role,
            "preferred_language": user.profile.preferred_language if user.profile else "en"
        }
    }

@router.post("/demo-login/{profile_type}", response_model=TokenResponse)
def demo_login(profile_type: str, db: Session = Depends(get_db)):
    """
    Convenient 1-click login for test personas:
    - 'student' -> student_kavya (SC student, Post-Matric)
    - 'senior' -> senior_basappa (Senior citizen, Sandhya Suraksha)
    - 'farmer' -> farmer_deepak (Farmer, PM-KISAN)
    - 'admin' -> admin
    """
    mapping = {
        "student": "student_kavya",
        "senior": "senior_basappa",
        "farmer": "farmer_deepak",
        "admin": "admin"
    }
    username = mapping.get(profile_type.lower())
    if not username:
        raise HTTPException(status_code=400, detail="Invalid demo profile type.")

    user = db.query(User).filter(User.username == username).first()
    if not user:
        raise HTTPException(status_code=404, detail="Demo user not found. Ensure database is seeded.")

    token = create_access_token(data={"sub": user.username, "role": user.role})
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
            "role": user.role,
            "preferred_language": user.profile.preferred_language if user.profile else "en"
        }
    }

@router.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "username": current_user.username,
        "email": current_user.email,
        "phone": current_user.phone,
        "role": current_user.role,
        "profile": {
            "full_name": current_user.profile.full_name if current_user.profile else current_user.username,
            "preferred_language": current_user.profile.preferred_language if current_user.profile else "en",
            "state": current_user.profile.state if current_user.profile else "Karnataka",
            "district": current_user.profile.district if current_user.profile else "",
            "occupation": current_user.profile.occupation if current_user.profile else "",
            "caste_category": current_user.profile.caste_category if current_user.profile else "",
            "annual_income": current_user.profile.annual_income if current_user.profile else 0.0,
            "is_student": current_user.profile.is_student if current_user.profile else False,
            "age": current_user.profile.age if current_user.profile else None
        }
    }
