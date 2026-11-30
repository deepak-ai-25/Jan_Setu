import datetime
from sqlalchemy import (
    Column, Integer, String, Text, Boolean, Float, DateTime, ForeignKey
)
from sqlalchemy.orm import relationship
from app.database import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(100), unique=True, index=True, nullable=False)
    email = Column(String(150), unique=True, index=True, nullable=False)
    phone = Column(String(20), nullable=True)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(50), default="citizen")  # "citizen" or "admin"
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    # Relationships
    profile = relationship("CitizenProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    documents = relationship("DocumentRecord", back_populates="user", cascade="all, delete-orphan")
    action_cards = relationship("SevaActionCard", back_populates="user", cascade="all, delete-orphan")
    grievances = relationship("GrievanceRecord", back_populates="user", cascade="all, delete-orphan")
    consents = relationship("ConsentRecord", back_populates="user", cascade="all, delete-orphan")
    chat_sessions = relationship("ChatSession", back_populates="user", cascade="all, delete-orphan")

class CitizenProfile(Base):
    __tablename__ = "citizen_profiles"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    full_name = Column(String(150), nullable=False)
    preferred_language = Column(String(10), default="en")  # "en", "kn", "hi"
    state = Column(String(100), default="Karnataka")
    district = Column(String(100), nullable=True)
    taluk = Column(String(100), nullable=True)
    age = Column(Integer, nullable=True)
    gender = Column(String(20), nullable=True)
    occupation = Column(String(100), nullable=True)  # "Student", "Farmer", "Senior Citizen", "Daily Wage", etc.
    caste_category = Column(String(50), nullable=True)  # "SC", "ST", "Cat-1", "2A", "2B", "3A", "3B", "General"
    annual_income = Column(Float, nullable=True)  # in INR
    land_holding_acres = Column(Float, default=0.0)
    has_disability = Column(Boolean, default=False)
    is_student = Column(Boolean, default=False)
    education_level = Column(String(100), nullable=True)
    ration_card_type = Column(String(50), nullable=True)  # "BPL", "AAY", "APL", "None"
    seva_passport_enabled = Column(Boolean, default=True)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)
    
    user = relationship("User", back_populates="profile")

class ConsentRecord(Base):
    __tablename__ = "consent_records"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    data_scope = Column(String(100), nullable=False)  # "seva_passport_storage", "document_reuse", "eligibility_evaluation"
    purpose = Column(Text, nullable=False)
    granted = Column(Boolean, default=True)
    granted_at = Column(DateTime, default=datetime.datetime.utcnow)
    revoked_at = Column(DateTime, nullable=True)
    
    user = relationship("User", back_populates="consents")

class DocumentRecord(Base):
    __tablename__ = "document_records"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    document_type = Column(String(100), nullable=False)  # "income_certificate", "caste_certificate", "residence_certificate", "ration_card", "academic_marks_card", "land_record"
    original_filename = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    file_size_bytes = Column(Integer, default=0)
    mime_type = Column(String(100), default="application/pdf")
    
    # OCR and Extraction fields
    extracted_text = Column(Text, nullable=True)
    extracted_data_json = Column(Text, nullable=True)  # JSON string of structured key-values
    confidence_score = Column(Float, default=0.85)
    verification_status = Column(String(50), default="Extracted - Awaiting Confirmation")  # "Verified", "Extracted - Awaiting Confirmation", "Incomplete"
    
    # Privacy & Safety
    is_pii_masked = Column(Boolean, default=True)
    consent_for_reuse = Column(Boolean, default=False)
    uploaded_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    user = relationship("User", back_populates="documents")

class SchemeRecord(Base):
    __tablename__ = "scheme_records"
    
    id = Column(Integer, primary_key=True, index=True)
    slug = Column(String(100), unique=True, index=True, nullable=False)
    scheme_name = Column(String(255), nullable=False)
    scheme_name_kn = Column(String(255), nullable=True)
    scheme_name_hi = Column(String(255), nullable=True)
    department = Column(String(200), nullable=False)
    state = Column(String(100), default="Karnataka")
    category = Column(String(100), nullable=False)  # "Scholarships", "Pensions", "Ration Card", "Land Records", "Certificates", "Grievances"
    description = Column(Text, nullable=False)
    description_kn = Column(Text, nullable=True)
    description_hi = Column(Text, nullable=True)
    benefit_details = Column(Text, nullable=True)
    official_url = Column(String(500), nullable=False)
    application_process = Column(Text, nullable=True)
    source_reference = Column(String(300), nullable=False)
    last_verified_date = Column(String(50), default="2026-11-01")
    is_active = Column(Boolean, default=True)
    
    rules = relationship("EligibilityRule", back_populates="scheme", uselist=False, cascade="all, delete-orphan")
    action_cards = relationship("SevaActionCard", back_populates="scheme")

class EligibilityRule(Base):
    __tablename__ = "eligibility_rules"
    
    id = Column(Integer, primary_key=True, index=True)
    scheme_id = Column(Integer, ForeignKey("scheme_records.id"), unique=True, nullable=False)
    min_age = Column(Integer, nullable=True)
    max_age = Column(Integer, nullable=True)
    max_income = Column(Float, nullable=True)  # INR
    allowed_categories_json = Column(Text, nullable=True)  # JSON array e.g. ["SC", "ST", "Cat-1"]
    allowed_occupations_json = Column(Text, nullable=True)  # JSON array e.g. ["Student", "Farmer"]
    required_state = Column(String(100), default="Karnataka")
    required_documents_json = Column(Text, nullable=False)  # JSON array of document_type strings
    special_conditions_json = Column(Text, nullable=True)  # JSON array of conditions
    
    scheme = relationship("SchemeRecord", back_populates="rules")

class SevaActionCard(Base):
    __tablename__ = "seva_action_cards"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    scheme_id = Column(Integer, ForeignKey("scheme_records.id"), nullable=True)
    service_name = Column(String(255), nullable=False)
    eligibility_status = Column(String(50), nullable=False)  # "Potentially Eligible", "Not Eligible", "Insufficient Information"
    eligibility_details_json = Column(Text, nullable=True)  # Conditions satisfied, conditions unmet, explanations
    available_docs_json = Column(Text, nullable=True)  # JSON list
    missing_docs_json = Column(Text, nullable=True)  # JSON list
    next_steps_json = Column(Text, nullable=True)  # JSON list of actionable instructions
    official_url = Column(String(500), nullable=False)
    citations_json = Column(Text, nullable=True)  # JSON list of verified references
    progress_percent = Column(Integer, default=25)
    is_saved = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)
    
    user = relationship("User", back_populates="action_cards")
    scheme = relationship("SchemeRecord", back_populates="action_cards")

class GrievanceRecord(Base):
    __tablename__ = "grievance_records"
    
    id = Column(Integer, primary_key=True, index=True)
    tracking_ref = Column(String(100), unique=True, index=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    department = Column(String(200), nullable=False)
    title = Column(String(255), nullable=False)
    details = Column(Text, nullable=False)
    location = Column(String(255), nullable=True)
    incident_date = Column(String(50), nullable=True)
    relief_sought = Column(Text, nullable=False)
    status = Column(String(50), default="Drafted")  # "Drafted", "Submitted to Portal", "Under Verification", "Disposed"
    status_timeline_json = Column(Text, nullable=True)  # JSON array of milestone events
    official_portal_url = Column(String(500), nullable=True)
    is_demo_mode = Column(Boolean, default=True)
    disclaimer_notice = Column(String(255), default="Simulated Grievance in Demo Mode. Real submission requires authorized IPGRS/CPGRAMS API.")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)
    
    user = relationship("User", back_populates="grievances")

class SourceDocument(Base):
    __tablename__ = "source_documents"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    department = Column(String(200), nullable=False)
    scheme_name = Column(String(200), nullable=True)
    state = Column(String(100), default="Karnataka")
    source_url = Column(String(500), nullable=False)
    publication_date = Column(String(50), nullable=True)
    document_type = Column(String(50), default="Official Notification / Circular")
    file_path = Column(String(500), nullable=True)
    chunk_count = Column(Integer, default=0)
    uploaded_at = Column(DateTime, default=datetime.datetime.utcnow)

class ChatSession(Base):
    __tablename__ = "chat_sessions"
    
    id = Column(Integer, primary_key=True, index=True)
    session_uuid = Column(String(100), unique=True, index=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    language = Column(String(10), default="en")
    title = Column(String(255), default="Service Assistance Chat")
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    user = relationship("User", back_populates="chat_sessions")
    messages = relationship("ChatMessage", back_populates="session", cascade="all, delete-orphan")

class ChatMessage(Base):
    __tablename__ = "chat_messages"
    
    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("chat_sessions.id"), nullable=False)
    role = Column(String(20), nullable=False)  # "user" or "assistant"
    content = Column(Text, nullable=False)
    language = Column(String(10), default="en")
    citations_json = Column(Text, nullable=True)  # JSON array of sources
    suggested_action_card_id = Column(Integer, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    session = relationship("ChatSession", back_populates="messages")
