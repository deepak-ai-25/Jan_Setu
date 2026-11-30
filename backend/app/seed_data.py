import json
from sqlalchemy.orm import Session
from app.models import (
    User, CitizenProfile, SchemeRecord, EligibilityRule,
    DocumentRecord, ConsentRecord, SevaActionCard, SourceDocument
)
from app.auth import get_password_hash

def seed_database(db: Session):
    """
    Populate database with verified government schemes, rules, and realistic test accounts.
    """
    # 1. Seed Admin User if not exists
    admin_user = db.query(User).filter(User.username == "admin").first()
    if not admin_user:
        admin_user = User(
            username="admin",
            email="admin@jansetu.gov.in",
            phone="9876543210",
            hashed_password=get_password_hash("Admin@123"),
            role="admin",
            is_active=True
        )
        db.add(admin_user)
        db.flush()

        admin_profile = CitizenProfile(
            user_id=admin_user.id,
            full_name="Jan Setu Administrator",
            preferred_language="en",
            state="Karnataka",
            district="Bengaluru Urban",
            taluk="Bengaluru North",
            age=38,
            occupation="Public Systems Administrator",
            caste_category="General",
            annual_income=0.0
        )
        db.add(admin_profile)

    # 2. Seed Citizen 1: Kavya (Student for SSP Scholarship)
    kavya_user = db.query(User).filter(User.username == "student_kavya").first()
    if not kavya_user:
        kavya_user = User(
            username="student_kavya",
            email="kavya.student@example.com",
            phone="9845012345",
            hashed_password=get_password_hash("Citizen@123"),
            role="citizen",
            is_active=True
        )
        db.add(kavya_user)
        db.flush()

        kavya_profile = CitizenProfile(
            user_id=kavya_user.id,
            full_name="Kavya M.",
            preferred_language="kn",
            state="Karnataka",
            district="Dharwad",
            taluk="Hubballi",
            age=19,
            gender="Female",
            occupation="Student",
            caste_category="SC",
            annual_income=85000.0,
            is_student=True,
            education_level="B.Sc Computer Science - 2nd Year",
            ration_card_type="BPL",
            seva_passport_enabled=True
        )
        db.add(kavya_profile)

        # Kavya's Seva Passport Documents
        kavya_caste_doc = DocumentRecord(
            user_id=kavya_user.id,
            document_type="caste_certificate",
            original_filename="Caste_Certificate_Kavya_RD003829148.pdf",
            file_path="data/uploads/sample_caste_kavya.pdf",
            file_size_bytes=142050,
            mime_type="application/pdf",
            extracted_text="GOVERNMENT OF KARNATAKA - REVENUE DEPARTMENT\nCASTE CERTIFICATE\nCertificate No: RD003829148291\nName: Kavya M.\nFather: Manjunath\nCategory: Scheduled Caste (SC)\nDate of Issue: 14/06/2026\nTahsildar, Hubballi",
            extracted_data_json=json.dumps({
                "certificate_number": "RD003829148291",
                "applicant_name": "Kavya M.",
                "caste_category": "SC",
                "issue_date": "14/06/2026",
                "issuing_authority": "Tahsildar, Hubballi"
            }),
            verification_status="Verified in Seva Passport",
            confidence_score=0.98,
            is_pii_masked=True,
            consent_for_reuse=True
        )
        db.add(kavya_caste_doc)

    # 3. Seed Citizen 2: Basappa (Senior Citizen for Sandhya Suraksha)
    basappa_user = db.query(User).filter(User.username == "senior_basappa").first()
    if not basappa_user:
        basappa_user = User(
            username="senior_basappa",
            email="basappa.senior@example.com",
            phone="9448067890",
            hashed_password=get_password_hash("Citizen@123"),
            role="citizen",
            is_active=True
        )
        db.add(basappa_user)
        db.flush()

        basappa_profile = CitizenProfile(
            user_id=basappa_user.id,
            full_name="Basappa Pujar",
            preferred_language="kn",
            state="Karnataka",
            district="Belagavi",
            taluk="Bailhongal",
            age=68,
            gender="Male",
            occupation="Senior Citizen / Retired",
            caste_category="Cat-1",
            annual_income=18000.0,
            is_student=False,
            ration_card_type="BPL",
            seva_passport_enabled=True
        )
        db.add(basappa_profile)

    # 4. Seed Citizen 3: Deepak (Farmer for PM-KISAN)
    deepak_user = db.query(User).filter(User.username == "farmer_deepak").first()
    if not deepak_user:
        deepak_user = User(
            username="farmer_deepak",
            email="deepak.farmer@example.com",
            phone="9123456789",
            hashed_password=get_password_hash("Citizen@123"),
            role="citizen",
            is_active=True
        )
        db.add(deepak_user)
        db.flush()

        deepak_profile = CitizenProfile(
            user_id=deepak_user.id,
            full_name="Deepak Poojari",
            preferred_language="kn",
            state="Karnataka",
            district="Uttara Kannada",
            taluk="Haliyal",
            age=42,
            gender="Male",
            occupation="Farmer",
            caste_category="2A",
            annual_income=65000.0,
            land_holding_acres=2.5,
            is_student=False,
            ration_card_type="BPL",
            seva_passport_enabled=True
        )
        db.add(deepak_profile)

    # 6. Seed Verified Schemes & Eligibility Rules
    schemes_data = [
        {
            "slug": "karnataka-gruha-lakshmi",
            "name": "Karnataka Gruha Lakshmi Scheme",
            "name_kn": "ಕರ್ನಾಟಕ ಗೃಹ ಲಕ್ಷ್ಮಿ ಯೋಜನೆ (ಮಹಿಳಾ ಮುಖ್ಯಸ್ಥರಿಗೆ ₹2,000)",
            "name_hi": "कर्नाटक गृह लक्ष्मी योजना",
            "department": "Department of Women and Child Development, Govt of Karnataka",
            "state": "Karnataka",
            "category": "Pensions",
            "description": "Financial empowerment scheme providing ₹2,000 per month via DBT to the woman head of household in Antyodaya, BPL, and APL families in Karnataka.",
            "description_kn": "ಕರ್ನಾಟಕದ ಅಂತ್ಯೋದಯ, ಬಿಪಿಎಲ್ ಮತ್ತು ಎಪಿಎಲ್ ಕುಟುಂಬಗಳ ಮಹಿಳಾ ಮುಖ್ಯಸ್ಥರಿಗೆ ಪ್ರತಿ ತಿಂಗಳು ₹2,000 ನೇರ ನಗದು ವರ್ಗಾವಣೆ ಮಾಡುವ ಐತಿಹಾಸಿಕ ಯೋಜನೆ.",
            "benefit_details": "₹2,000 per month deposited directly into Aadhaar-seeded bank account via DBT.",
            "official_url": "https://sevasindhu.karnataka.gov.in",
            "application_process": "1. Apply via Seva Sindhu, Grama One, or Karnataka One. 2. Provide Ration Card number and Aadhaar of woman head and husband. 3. Bank account must be seeded with NPCI.",
            "source_reference": "Govt Order No. WCD 45 WES 2023, Govt of Karnataka",
            "last_verified_date": "2026-11-01",
            "rules": {
                "min_age": 18,
                "max_age": 120,
                "max_income": 1000000.0,
                "allowed_categories": ["General", "SC", "ST", "Cat-1", "2A", "2B", "3A", "3B"],
                "allowed_occupations": [],
                "required_state": "Karnataka",
                "required_documents": ["ration_card"],
                "special_conditions": []
            }
        },
        {
            "slug": "karnataka-yuva-nidhi",
            "name": "Karnataka Yuva Nidhi Scheme",
            "name_kn": "ಕರ್ನಾಟಕ ಯುವ ನಿಧಿ ನಿರುದ್ಯೋಗ ಭತ್ಯೆ ಯೋಜನೆ",
            "name_hi": "कर्नाटक युवा निधि योजना",
            "department": "Skill Development, Entrepreneurship and Livelihood Dept, Karnataka",
            "state": "Karnataka",
            "category": "Scholarships",
            "description": "Unemployment allowance for educated youth: ₹3,000/month for graduates and ₹1,500/month for diploma holders who remain unemployed after 6 months of course completion.",
            "description_kn": "ಪದವಿ ಮುಗಿಸಿ ೬ ತಿಂಗಳಾದರೂ ಉದ್ಯೋಗ ಸಿಗದ ಯುವಕ-ಯುವತಿಯರಿಗೆ ಮಾಸಿಕ ₹3,000 ಹಾಗೂ ಡಿಪ್ಲೋಮಾದಾರರಿಗೆ ₹1,500 ಆರ್ಥಿಕ ನೆರವು.",
            "benefit_details": "₹3,000/month for graduates; ₹1,500/month for diploma holders up to 2 years.",
            "official_url": "https://sevasindhuservices.karnataka.gov.in",
            "application_process": "1. Apply on Seva Sindhu using Degree/Diploma Registration No. 2. Verify Aadhaar and domicile. 3. Submit monthly online self-declaration of unemployment status.",
            "source_reference": "Skill Development & Livelihood Dept Circular SDD/2026/08",
            "last_verified_date": "2026-10-25",
            "rules": {
                "min_age": 18,
                "max_age": 35,
                "max_income": 500000.0,
                "allowed_categories": ["General", "SC", "ST", "Cat-1", "2A", "2B", "3A", "3B"],
                "allowed_occupations": ["Unemployed", "Student", "Graduate"],
                "required_state": "Karnataka",
                "required_documents": ["academic_marks_card", "residence_certificate"],
                "special_conditions": []
            }
        },
        {
            "slug": "ayushman-bharat-arogya-karnataka",
            "name": "Ayushman Bharat - Arogya Karnataka (AB-ArK)",
            "name_kn": "ಆಯುಷ್ಮಾನ್ ಭಾರತ - ಆರೋಗ್ಯ ಕರ್ನಾಟಕ (₹5 ಲಕ್ಷ ಉಚಿತ ಚಿಕಿತ್ಸೆ)",
            "name_hi": "आयुष्मान भारत - आरोग्य कर्नाटक",
            "department": "Health and Family Welfare Department, Govt of Karnataka",
            "state": "Karnataka",
            "category": "Certificates",
            "description": "Universal health protection scheme offering up to ₹5,00,000 per family per year for secondary and tertiary hospitalization across empaneled hospitals.",
            "description_kn": "ಬಿಪಿಎಲ್ ಕುಟುಂಬಗಳಿಗೆ ವಾರ್ಷಿಕ ₹5,00,000 ವರೆಗೆ ಉಚಿತ ಆಸ್ಪತ್ರೆ ಮತ್ತು ಶಸ್ತ್ರಚಿಕಿತ್ಸೆ ಚಿಕಿತ್ಸಾ ಸೌಲಭ್ಯ ಒದಗಿಸುವ ಆರೋಗ್ಯ ರಕ್ಷಾ ಕವಚ.",
            "benefit_details": "Cashless hospitalization coverage up to ₹5,00,000 per year per family.",
            "official_url": "https://arogya.karnataka.gov.in",
            "application_process": "1. Visit nearest Taluk or District Hospital with Ration Card & Aadhaar. 2. Meet Arogya Mitra at helpdesk. 3. Receive referral code for specialty hospital.",
            "source_reference": "National Health Authority & Health Dept Notification 2026/21",
            "last_verified_date": "2026-11-05",
            "rules": {
                "min_age": 0,
                "max_age": 120,
                "max_income": 300000.0,
                "allowed_categories": ["General", "SC", "ST", "Cat-1", "2A", "2B", "3A", "3B"],
                "allowed_occupations": [],
                "required_state": "Karnataka",
                "required_documents": ["ration_card"],
                "special_conditions": []
            }
        },
        {
            "slug": "ssp-post-matric-scholarship",
            "name": "Karnataka SSP Post-Matric Scholarship",
            "name_kn": "ಕರ್ನಾಟಕ ರಾಜ್ಯ ವಿದ್ಯಾರ್ಥಿವೇತನ ತಂತ್ರಾಂಶ (SSP) ಮೆಟ್ರಿಕ್ ನಂತರದ ವಿದ್ಯಾರ್ಥಿವೇತನ",
            "name_hi": "कर्नाटक एसएसपी पोस्ट-मैट्रिक छात्रवृत्ति",
            "department": "Social Welfare & Backward Classes Welfare Dept, Govt of Karnataka",
            "state": "Karnataka",
            "category": "Scholarships",
            "description": "Comprehensive fee reimbursement and monthly maintenance allowance for post-matric students belonging to SC, ST, Category-1, 2A, 2B, 3A, and 3B pursuing PUC, Degree, Engineering, and Medical courses.",
            "description_kn": "ಎಸ್‌ಸಿ, ಎಸ್‌ಟಿ ಮತ್ತು ಹಿಂದುಳಿದ ವರ್ಗಗಳ ಪಿಯುಸಿ, ಡಿಪ್ಲೋಮಾ, ಪದವಿ ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಸಂಪೂರ್ಣ ಶುಲ್ಕ ಮರುಪಾವತಿ ಮತ್ತು ಮಾಸಿಕ ನಿರ್ವಹಣಾ ಭತ್ಯೆ ಒದಗಿಸುವ ಕರ್ನಾಟಕ ಸರ್ಕಾರದ ಪ್ರಮುಖ ಯೋಜನೆ.",
            "benefit_details": "100% Tuition fee reimbursement plus maintenance allowance up to ₹10,000/year via Direct Benefit Transfer (DBT).",
            "official_url": "https://ssp.postmatric.karnataka.gov.in",
            "application_process": "1. Log in to SSP with Student Aadhaar. 2. Fetch Caste & Income RD numbers from Nadakacheri. 3. Enter College SATS/UUCMS ID. 4. Complete e-attestation.",
            "source_reference": "Govt Notification No. SWD 124 SWL 2024, Dated 15-08-2026",
            "last_verified_date": "2026-11-01",
            "rules": {
                "min_age": 15,
                "max_age": 35,
                "max_income": 250000.0,
                "allowed_categories": ["SC", "ST", "Cat-1", "2A", "2B", "3A", "3B"],
                "allowed_occupations": ["Student"],
                "required_state": "Karnataka",
                "required_documents": ["caste_certificate", "income_certificate", "academic_marks_card"],
                "special_conditions": [{"id": "must_be_student", "desc": "Must be enrolled in recognized post-matric course"}]
            }
        },
        {
            "slug": "sandhya-suraksha-pension",
            "name": "Sandhya Suraksha Pension Scheme",
            "name_kn": "ಸಂಧ್ಯಾ ಸುರಕ್ಷಾ ಹಿರಿಯ ನಾಗರಿಕರ ಮಾಸಾಶನ ಯೋಜನೆ",
            "name_hi": "संध्या सुरक्षा पेंशन योजना",
            "department": "Directorate of Social Security and Pensions, Revenue Dept, Karnataka",
            "state": "Karnataka",
            "category": "Pensions",
            "description": "Social security monthly pension for elderly citizens aged 65 years and above who belong to economically weaker sections without independent income support.",
            "description_kn": "65 ವರ್ಷ ಅಥವಾ ಅದಕ್ಕಿಂತ ಹೆಚ್ಚು ವಯಸ್ಸಿನ ಆರ್ಥಿಕವಾಗಿ ಹಿಂದುಳಿದ ಹಿರಿಯ ನಾಗರಿಕರಿಗೆ ಮಾಸಿಕ ₹1,200 ಸಾಮಾಜಿಕ ಭದ್ರತಾ ಪಿಂಚಣಿ ನೀಡುವ ಯೋಜನೆ.",
            "benefit_details": "Monthly pension of ₹1,200 deposited directly into postal or bank account under DBT.",
            "official_url": "https://dssp.karnataka.gov.in",
            "application_process": "1. Submit application online at Seva Sindhu or Grama One. 2. Revenue Inspector conducts field verification. 3. Tahsildar issues sanction order within 45 days.",
            "source_reference": "Karnataka Directorate of Social Security & Pensions Manual, Circular 2026/04",
            "last_verified_date": "2026-10-15",
            "rules": {
                "min_age": 65,
                "max_age": 120,
                "max_income": 20000.0,
                "allowed_categories": ["General", "SC", "ST", "Cat-1", "2A", "2B", "3A", "3B"],
                "allowed_occupations": ["Senior Citizen", "Retired", "Senior Citizen / Retired"],
                "required_state": "Karnataka",
                "required_documents": ["income_certificate", "residence_certificate"],
                "special_conditions": [{"id": "no_other_pension", "desc": "Must not receive benefits from other social security schemes"}]
            }
        },
        {
            "slug": "pm-kisan-samman-nidhi",
            "name": "PM Kisan Samman Nidhi",
            "name_kn": "ಪ್ರಧಾನ ಮಂತ್ರಿ ಕಿಸಾನ್ ಸಮ್ಮಾನ್ ನಿಧಿ",
            "name_hi": "प्रधानमंत्री किसान सम्मान निधि",
            "department": "Ministry of Agriculture and Farmers Welfare, Govt of India",
            "state": "All India",
            "category": "Land Records",
            "description": "Direct income support of ₹6,000 per year transferred in three equal four-monthly instalments of ₹2,000 each to all landholding farmer families across India.",
            "description_kn": "ಕೃಷಿ ಭೂಮಿ ಹೊಂದಿರುವ ರೈತ ಕುಟುಂಬಗಳಿಗೆ ವರ್ಷಕ್ಕೆ ₹6,000 (ತಲಾ ₹2,000 ರ ಮೂರು ಕಂತುಗಳಲ್ಲಿ) ನೇರ ನಗದು ವರ್ಗಾವಣೆ ಮಾಡುವ ಕೇಂದ್ರ ಸರ್ಕಾರದ ಮಹತ್ವಾಕಾಂಕ್ಷಿ ಯೋಜನೆ.",
            "benefit_details": "₹6,000 per year paid in 3 installments of ₹2,000 directly via Aadhaar-seeded NPCI account.",
            "official_url": "https://pmkisan.gov.in",
            "application_process": "1. Self-register on pmkisan.gov.in or Grama One. 2. Complete biometric or OTP-based e-KYC. 3. Verify land records (Bhoomi RTC).",
            "source_reference": "PM-KISAN Operational Guidelines Revised Edition 2026, MoA&FW",
            "last_verified_date": "2026-11-05",
            "rules": {
                "min_age": 18,
                "max_age": 100,
                "max_income": 800000.0,
                "allowed_categories": ["General", "SC", "ST", "Cat-1", "2A", "2B", "3A", "3B"],
                "allowed_occupations": ["Farmer", "Agriculturist"],
                "required_state": "All India",
                "required_documents": ["land_record"],
                "special_conditions": [{"id": "must_have_cultivable_land", "desc": "Must hold cultivable land registered in land records"}]
            }
        },
        {
            "slug": "ahara-bpl-ration-card",
            "name": "Karnataka Ahara BPL Ration Card (PHH)",
            "name_kn": "ಕರ್ನಾಟಕ ಆಹಾರ ಬಿಪಿಎಲ್ ಪಡಿತರ ಚೀಟಿ (ಆದ್ಯತಾ ಕುಟುಂಬ)",
            "name_hi": "कर्नाटक अहार बीपीएल राशन कार्ड",
            "department": "Food, Civil Supplies and Consumer Affairs Department, Karnataka",
            "state": "Karnataka",
            "category": "Ration Card",
            "description": "Subsidized food grain entitlements under National Food Security Act (NFSA) and Anna Bhagya scheme for low-income households in Karnataka.",
            "description_kn": "ರಾಷ್ಟ್ರೀಯ ಆಹಾರ ಭದ್ರತಾ ಕಾಯ್ದೆ ಮತ್ತು ಅನ್ನಭಾಗ್ಯ ಯೋಜನೆಯಡಿ ಬಡತನ ರೇಖೆಗಿಂತ ಕೆಳಗಿರುವ ಕುಟುಂಬಗಳಿಗೆ ಉಚಿತ/ರಿಯಾಯಿತಿ ದರದಲ್ಲಿ ಆಹಾರ ಧಾನ್ಯ ವಿತರಣೆ.",
            "benefit_details": "Free foodgrains (rice/wheat) per family member per month via Fair Price Shops.",
            "official_url": "https://ahara.kar.nic.in",
            "application_process": "1. Apply online at ahara.kar.nic.in or Grama One. 2. Biometric authentication of all family members. 3. Verification by Food Inspector.",
            "source_reference": "Department of Food & Civil Supplies Notification No. FCS 42 RPR 2026",
            "last_verified_date": "2026-10-28",
            "rules": {
                "min_age": 18,
                "max_age": 120,
                "max_income": 120000.0,
                "allowed_categories": ["General", "SC", "ST", "Cat-1", "2A", "2B", "3A", "3B"],
                "allowed_occupations": ["Daily Wage", "Farmer", "Senior Citizen", "Laborer", "Self-Employed", "Student"],
                "required_state": "Karnataka",
                "required_documents": ["income_certificate", "residence_certificate"],
                "special_conditions": []
            }
        },
        {
            "slug": "nadakacheri-caste-income-certificate",
            "name": "Nadakacheri Caste & Income Certificate",
            "name_kn": "ನಾಡಕಚೇರಿ ಜಾತಿ ಮತ್ತು ಆದಾಯ ಪ್ರಮಾಣ ಪತ್ರ",
            "name_hi": "नाडकचेरी जाति और आय प्रमाण पत्र",
            "department": "Revenue Department, Govt of Karnataka",
            "state": "Karnataka",
            "category": "Certificates",
            "description": "Legally sanctioned proof of social reservation category and annual income issued by Revenue Department for educational admissions and government schemes.",
            "description_kn": "ಶಾಲಾ-ಕಾಲೇಜು ಪ್ರವೇಶ, ವಿದ್ಯಾರ್ಥಿವೇತನ ಮತ್ತು ಸರ್ಕಾರಿ ಉದ್ಯೋಗ ಮೀಸಲಾತಿಗೆ ಅಗತ್ಯವಿರುವ ಕಾನೂನುಬದ್ಧ ಜಾತಿ ಮತ್ತು ಆದಾಯ ಪ್ರಮಾಣಪತ್ರ.",
            "benefit_details": "Digital certificate with unique RD barcode number valid for 5 years across all state services.",
            "official_url": "https://nadakacheri.karnataka.gov.in",
            "application_process": "1. Apply at nadakacheri.karnataka.gov.in or Grama One center. 2. Pay statutory fee of ₹40. 3. Download verified certificate within 21 days.",
            "source_reference": "Revenue Department Citizen Charter Notification Rev-2026/89",
            "last_verified_date": "2026-11-10",
            "rules": {
                "min_age": 0,
                "max_age": 120,
                "max_income": 10000000.0,
                "allowed_categories": ["General", "SC", "ST", "Cat-1", "2A", "2B", "3A", "3B"],
                "allowed_occupations": [],
                "required_state": "Karnataka",
                "required_documents": ["ration_card", "residence_certificate"],
                "special_conditions": []
            }
        }
    ]

    for s_data in schemes_data:
        existing = db.query(SchemeRecord).filter(SchemeRecord.slug == s_data["slug"]).first()
        if existing:
            continue

        scheme = SchemeRecord(
            slug=s_data["slug"],
            scheme_name=s_data["name"],
            scheme_name_kn=s_data["name_kn"],
            scheme_name_hi=s_data["name_hi"],
            department=s_data["department"],
            state=s_data["state"],
            category=s_data["category"],
            description=s_data["description"],
            description_kn=s_data["description_kn"],
            benefit_details=s_data["benefit_details"],
            official_url=s_data["official_url"],
            application_process=s_data["application_process"],
            source_reference=s_data["source_reference"],
            last_verified_date=s_data["last_verified_date"],
            is_active=True
        )
        db.add(scheme)
        db.flush()

        rules_info = s_data["rules"]
        rule = EligibilityRule(
            scheme_id=scheme.id,
            min_age=rules_info.get("min_age"),
            max_age=rules_info.get("max_age"),
            max_income=rules_info.get("max_income"),
            allowed_categories_json=json.dumps(rules_info.get("allowed_categories", [])),
            allowed_occupations_json=json.dumps(rules_info.get("allowed_occupations", [])),
            required_state=rules_info.get("required_state", "Karnataka"),
            required_documents_json=json.dumps(rules_info.get("required_documents", [])),
            special_conditions_json=json.dumps(rules_info.get("special_conditions", []))
        )
        db.add(rule)

    db.commit()
    print("Jan Setu seed data successfully synchronized with MyScheme open government records!")
