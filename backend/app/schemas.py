from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

# Auth Schemas
class UserRegister(BaseModel):
    name: Optional[str] = None
    mobile_number: Optional[str] = None
    username: Optional[str] = None
    email: Optional[str] = None
    password: str
    phone: Optional[str] = None
    preferred_language: Optional[str] = "en"
    role: Optional[str] = "citizen"

class UserLogin(BaseModel):
    username_or_email: Optional[str] = None
    mobile_number: Optional[str] = None
    name: Optional[str] = None
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: Dict[str, Any]

# Citizen Profile Schemas
class CitizenProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    preferred_language: Optional[str] = None
    state: Optional[str] = None
    district: Optional[str] = None
    taluk: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    occupation: Optional[str] = None
    caste_category: Optional[str] = None
    annual_income: Optional[float] = None
    land_holding_acres: Optional[float] = None
    has_disability: Optional[bool] = None
    is_student: Optional[bool] = None
    education_level: Optional[str] = None
    ration_card_type: Optional[str] = None
    seva_passport_enabled: Optional[bool] = None

class CitizenProfileOut(BaseModel):
    id: int
    user_id: int
    full_name: str
    preferred_language: str
    state: str
    district: Optional[str]
    taluk: Optional[str]
    age: Optional[int]
    gender: Optional[str]
    occupation: Optional[str]
    caste_category: Optional[str]
    annual_income: Optional[float]
    land_holding_acres: float
    has_disability: bool
    is_student: bool
    education_level: Optional[str]
    ration_card_type: Optional[str]
    seva_passport_enabled: bool

    class Config:
        from_attributes = True

# Consent Schemas
class ConsentRequest(BaseModel):
    data_scope: str
    purpose: str
    granted: bool

class ConsentResponse(BaseModel):
    id: int
    user_id: int
    data_scope: str
    purpose: str
    granted: bool
    granted_at: datetime

    class Config:
        from_attributes = True

# Document Schemas
class DocumentConfirmation(BaseModel):
    document_type: str
    extracted_data: Dict[str, Any]
    consent_for_reuse: bool = False
    temporary_file_path: Optional[str] = None
    original_filename: Optional[str] = None

class DocumentCompletenessReport(BaseModel):
    document_type: str
    is_readable: bool
    confidence_score: float
    extracted_fields: Dict[str, Any]
    missing_critical_fields: List[str]
    scheme_eligibility_match: Dict[str, Any]
    pii_masked_preview: Dict[str, str]
    disclaimer: str

# Eligibility Schemas
class EligibilityCheckRequest(BaseModel):
    scheme_slug: Optional[str] = None
    scheme_id: Optional[int] = None
    # Optional override parameters if citizen wants to check without profile
    profile_override: Optional[Dict[str, Any]] = None

class EligibilityCheckResponse(BaseModel):
    scheme_id: int
    scheme_name: str
    department: str
    status: str  # "Potentially Eligible", "Not Eligible", "Insufficient Information"
    conditions_satisfied: List[str]
    conditions_not_satisfied: List[str]
    missing_information: List[str]
    required_documents: List[str]
    available_documents: List[str]
    missing_documents: List[str]
    explanation: str
    official_application_url: str
    source_reference: str
    last_verified_date: str
    disclaimer: str

# Seva Action Card Schemas
class ActionCardCreate(BaseModel):
    scheme_id: int
    service_name: str
    eligibility_status: str
    eligibility_details: Dict[str, Any]
    available_docs: List[str]
    missing_docs: List[str]
    next_steps: List[str]
    official_url: str
    citations: List[Dict[str, str]]
    progress_percent: int = 30

class ActionCardOut(BaseModel):
    id: int
    user_id: int
    scheme_id: Optional[int]
    service_name: str
    eligibility_status: str
    eligibility_details: Dict[str, Any]
    available_docs: List[str]
    missing_docs: List[str]
    next_steps: List[str]
    official_url: str
    citations: List[Dict[str, str]]
    progress_percent: int
    is_saved: bool
    created_at: datetime
    updated_at: datetime

# Chat & RAG Schemas
class ChatQueryRequest(BaseModel):
    message: str
    session_uuid: Optional[str] = None
    language: Optional[str] = "en"
    mode: Optional[str] = "standard"  # "standard", "sms_simulation"

class CitationItem(BaseModel):
    source_name: str
    department: str
    section_or_page: Optional[str] = None
    official_url: str
    verified_date: Optional[str] = None

class ChatQueryResponse(BaseModel):
    session_uuid: str
    reply: str
    language: str
    detected_intent: Optional[str] = None
    department: Optional[str] = None
    citations: List[CitationItem]
    is_grounded: bool
    suggested_action_card: Optional[Dict[str, Any]] = None
    missing_info_prompt: Optional[str] = None

# Grievance Schemas
class GrievanceDraftRequest(BaseModel):
    citizen_statement: str
    department: Optional[str] = None
    location: Optional[str] = None
    incident_date: Optional[str] = None
    relief_sought: Optional[str] = None

class GrievanceSubmitRequest(BaseModel):
    tracking_ref: Optional[str] = None
    department: str
    title: str
    details: str
    location: Optional[str] = None
    incident_date: Optional[str] = None
    relief_sought: str

class GrievanceOut(BaseModel):
    id: int
    tracking_ref: str
    user_id: int
    department: str
    title: str
    details: str
    location: Optional[str]
    incident_date: Optional[str]
    relief_sought: str
    status: str
    status_timeline: List[Dict[str, Any]]
    official_portal_url: Optional[str]
    is_demo_mode: bool
    disclaimer_notice: str
    created_at: datetime
    updated_at: datetime

# Admin Schemas
class SourceDocumentCreate(BaseModel):
    title: str
    department: str
    scheme_name: Optional[str] = None
    state: str = "Karnataka"
    source_url: str
    publication_date: Optional[str] = None
    document_type: str = "Official Notification / Circular"
