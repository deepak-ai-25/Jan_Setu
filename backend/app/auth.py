import datetime
import hashlib
import hmac
from typing import Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from sqlalchemy.orm import Session
from app.config import settings
from app.database import get_db
from app.models import User, CitizenProfile

try:
    import bcrypt
except ImportError:
    bcrypt = None

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login", auto_error=False)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    if bcrypt and hashed_password.startswith("$2b$"):
        try:
            return bcrypt.checkpw(plain_password.encode('utf-8'), hashed_password.encode('utf-8'))
        except Exception:
            pass
    # Fallback SHA-256 with salt
    computed = hashlib.sha256(f"{plain_password}:{settings.SECRET_KEY}".encode('utf-8')).hexdigest()
    return hmac.compare_digest(computed, hashed_password)

def get_password_hash(password: str) -> str:
    if bcrypt:
        try:
            salt = bcrypt.gensalt(rounds=10)
            return bcrypt.hashpw(password.encode('utf-8'), salt).decode('utf-8')
        except Exception:
            pass
    return hashlib.sha256(f"{password}:{settings.SECRET_KEY}".encode('utf-8')).hexdigest()

def get_or_create_guest_user(db: Session) -> User:
    """
    Retrieves or initializes a guest citizen profile to permit seamless guest document evaluation & passport access.
    """
    guest = db.query(User).filter(User.username == "guest_citizen").first()
    if not guest:
        guest = User(
            username="guest_citizen",
            email="guest@jansetu.in",
            phone="9999999999",
            hashed_password=get_password_hash("Guest@123"),
            role="citizen",
            is_active=True
        )
        db.add(guest)
        db.flush()
        guest_profile = CitizenProfile(
            user_id=guest.id,
            full_name="Guest Citizen",
            preferred_language="en",
            state="Karnataka"
        )
        db.add(guest_profile)
        db.commit()
        db.refresh(guest)
    elif not guest.profile:
        guest_profile = CitizenProfile(
            user_id=guest.id,
            full_name="Guest Citizen",
            preferred_language="en",
            state="Karnataka"
        )
        db.add(guest_profile)
        db.commit()
        db.refresh(guest)
    return guest

def create_access_token(data: dict, expires_delta: Optional[datetime.timedelta] = None) -> str:
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.datetime.utcnow() + expires_delta
    else:
        expire = datetime.datetime.utcnow() + datetime.timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt

def get_current_user_optional(
    token: Optional[str] = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
) -> Optional[User]:
    if not token:
        return None
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            return None
    except JWTError:
        return None
        
    user = db.query(User).filter(User.username == username).first()
    return user

def get_current_user(
    token: Optional[str] = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials or session expired.",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if not token:
        raise credentials_exception
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        username: str = payload.get("sub")
        if username is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
        
    user = db.query(User).filter(User.username == username).first()
    if user is None:
        raise credentials_exception
    return user

def get_current_admin(
    current_user: User = Depends(get_current_user)
) -> User:
    if current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator access required for this action."
        )
    return current_user
