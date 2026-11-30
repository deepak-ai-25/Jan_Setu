import json
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import SchemeRecord, EligibilityRule

router = APIRouter(prefix="/api/schemes", tags=["Schemes & Services"])

@router.get("")
def list_schemes(
    category: Optional[str] = Query(None, description="Filter by service category"),
    search: Optional[str] = Query(None, description="Search keyword in scheme name or description"),
    state: Optional[str] = Query(None, description="Filter by state"),
    db: Session = Depends(get_db)
):
    query = db.query(SchemeRecord).filter(SchemeRecord.is_active == True)

    if category and category.lower() != "all":
        query = query.filter(SchemeRecord.category.ilike(f"%{category}%"))

    if state:
        query = query.filter(
            (SchemeRecord.state.ilike(f"%{state}%")) | (SchemeRecord.state == "All India")
        )

    schemes = query.all()

    if search:
        search_lower = search.lower()
        schemes = [
            s for s in schemes
            if search_lower in s.scheme_name.lower()
            or search_lower in s.description.lower()
            or search_lower in s.department.lower()
        ]

    results = []
    for s in schemes:
        rules_data = {}
        if s.rules:
            rules_data = {
                "min_age": s.rules.min_age,
                "max_age": s.rules.max_age,
                "max_income": s.rules.max_income,
                "allowed_categories": json.loads(s.rules.allowed_categories_json or "[]"),
                "required_documents": json.loads(s.rules.required_documents_json or "[]")
            }

        results.append({
            "id": s.id,
            "slug": s.slug,
            "scheme_name": s.scheme_name,
            "scheme_name_kn": s.scheme_name_kn,
            "scheme_name_hi": s.scheme_name_hi,
            "department": s.department,
            "state": s.state,
            "category": s.category,
            "description": s.description,
            "description_kn": s.description_kn,
            "benefit_details": s.benefit_details,
            "official_url": s.official_url,
            "source_reference": s.source_reference,
            "last_verified_date": s.last_verified_date,
            "rules": rules_data
        })

    return results

@router.get("/categories")
def get_categories():
    return [
        {"id": "Scholarships", "name": "Scholarships", "name_kn": "ವಿದ್ಯಾರ್ಥಿವೇತನಗಳು", "icon": "GraduationCap", "desc": "Post-matric, fee reimbursement, NSP & SSP schemes"},
        {"id": "Pensions", "name": "Pensions", "name_kn": "ಪಿಂಚಣಿ ಯೋಜನೆಗಳು", "icon": "Users", "desc": "Sandhya Suraksha, widow, disability & senior citizen support"},
        {"id": "Grievances", "name": "Grievances", "name_kn": "ಸಾರ್ವಜನಿಕ ಕುಂದುಕೊರತೆ", "icon": "AlertCircle", "desc": "Janaspandana, Sakala, CPGRAMS & departmental complaints"},
        {"id": "Ration Card", "name": "Ration Card", "name_kn": "ಪಡಿತರ ಚೀಟಿ", "icon": "CreditCard", "desc": "BPL, AAY cards, Anna Bhagya & quota entitlement"},
        {"id": "Land Records", "name": "Land Records", "name_kn": "ಭೂ ದಾಖಲೆಗಳು", "icon": "MapPin", "desc": "Bhoomi RTC, Pahani, mutation & PM-KISAN seeding"},
        {"id": "Certificates", "name": "Certificates", "name_kn": "ಪ್ರಮಾಣ ಪತ್ರಗಳು", "icon": "FileCheck", "desc": "Nadakacheri Caste, Income & Residence certificates"}
    ]

@router.get("/{slug_or_id}")
def get_scheme_detail(slug_or_id: str, db: Session = Depends(get_db)):
    if slug_or_id.isdigit():
        scheme = db.query(SchemeRecord).filter(SchemeRecord.id == int(slug_or_id)).first()
    else:
        scheme = db.query(SchemeRecord).filter(SchemeRecord.slug == slug_or_id).first()

    if not scheme:
        raise HTTPException(status_code=404, detail="Government scheme record not found.")

    rules_data = {}
    if scheme.rules:
        rules_data = {
            "min_age": scheme.rules.min_age,
            "max_age": scheme.rules.max_age,
            "max_income": scheme.rules.max_income,
            "allowed_categories": json.loads(scheme.rules.allowed_categories_json or "[]"),
            "allowed_occupations": json.loads(scheme.rules.allowed_occupations_json or "[]"),
            "required_state": scheme.rules.required_state,
            "required_documents": json.loads(scheme.rules.required_documents_json or "[]"),
            "special_conditions": json.loads(scheme.rules.special_conditions_json or "[]")
        }

    return {
        "id": scheme.id,
        "slug": scheme.slug,
        "scheme_name": scheme.scheme_name,
        "scheme_name_kn": scheme.scheme_name_kn,
        "scheme_name_hi": scheme.scheme_name_hi,
        "department": scheme.department,
        "state": scheme.state,
        "category": scheme.category,
        "description": scheme.description,
        "description_kn": scheme.description_kn,
        "description_hi": scheme.description_hi,
        "benefit_details": scheme.benefit_details,
        "official_url": scheme.official_url,
        "application_process": scheme.application_process,
        "source_reference": scheme.source_reference,
        "last_verified_date": scheme.last_verified_date,
        "rules": rules_data
    }
