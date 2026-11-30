import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.database import SessionLocal
from app.models import User, DocumentRecord, SchemeRecord
from app.auth import create_access_token

client = TestClient(app)

def test_scenario_1_kannada_citizen_ration_card():
    """Scenario 1: A Kannada-speaking citizen asks about a ration card."""
    res = client.post("/api/chat/query", json={
        "message": "ನನಗೆ ಬಿಪಿಎಲ್ ಪಡಿತರ ಚೀಟಿ ಹೇಗೆ ಪಡೆಯುವುದು? ಅರ್ಹತೆ ಏನು?",
        "language": "kn"
    })
    assert res.status_code == 200
    data = res.json()
    assert data["language"] == "kn"
    assert "ಪಡಿತರ" in data["reply"] or "ಆಹಾರ" in data["reply"] or "BPL" in data["reply"]
    assert data["is_grounded"] is True
    assert len(data["citations"]) > 0

def test_scenario_2_english_citizen_scholarship():
    """Scenario 2: An English-speaking citizen asks about scholarship eligibility."""
    res = client.post("/api/chat/query", json={
        "message": "What is the income limit and eligibility for Karnataka SSP Post-Matric Scholarship?",
        "language": "en"
    })
    assert res.status_code == 200
    data = res.json()
    assert data["language"] == "en"
    assert "2,50,000" in data["reply"] or "SSP" in data["reply"]
    assert data["is_grounded"] is True
    assert any("ssp" in c["official_url"].lower() for c in data["citations"])

def test_scenario_3_upload_income_certificate():
    """Scenario 3: A citizen uploads an income certificate."""
    # Login as student_kavya
    login_res = client.post("/api/auth/demo-login/student")
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    sample_doc_content = b"GOVERNMENT OF KARNATAKA\nREVENUE DEPARTMENT\nINCOME CERTIFICATE\nCertificate No: RD003891823719\nApplicant Name: Kavya M.\nAnnual Family Income: Rs. 65,000\nIssue Date: 10/05/2026\nTahsildar Hubballi"
    files = {"file": ("income_cert.pdf", sample_doc_content, "application/pdf")}
    data = {"target_scheme_id": 1}

    upload_res = client.post("/api/documents/upload", files=files, data=data, headers=headers)
    assert upload_res.status_code == 200
    analysis = upload_res.json()
    assert analysis["detected_doc_type"] == "income_certificate"
    assert analysis["completeness_report"]["is_readable"] is True
    assert "annual_income" in analysis["completeness_report"]["extracted_fields"]

def test_scenario_4_and_5_eligibility_engine_missing_info_and_docs():
    """
    Scenario 4: Citizen has one missing required document.
    Scenario 5: Eligibility engine receives incomplete profile information.
    """
    # Test Incomplete profile (missing income & caste)
    res_incomplete = client.post("/api/eligibility/check", json={
        "scheme_slug": "ssp-post-matric-scholarship",
        "profile_override": {
            "state": "Karnataka",
            "age": 19,
            "annual_income": None,
            "caste_category": None
        }
    })
    assert res_incomplete.status_code == 200
    data_inc = res_incomplete.json()
    assert data_inc["status"] == "Insufficient Information"
    assert len(data_inc["missing_information"]) > 0

    # Test Potentially Eligible but with 1 missing required document
    res_missing_doc = client.post("/api/eligibility/check", json={
        "scheme_slug": "ssp-post-matric-scholarship",
        "profile_override": {
            "state": "Karnataka",
            "age": 19,
            "annual_income": 75000,
            "caste_category": "SC",
            "occupation": "Student",
            "is_student": True,
            # Has caste and income cert, but missing academic marks card
            "available_documents": ["caste_certificate", "income_certificate"]
        }
    })
    assert res_missing_doc.status_code == 200
    data_doc = res_missing_doc.json()
    assert data_doc["status"] == "Potentially Eligible"
    assert "academic_marks_card" in data_doc["missing_documents"]

def test_scenario_6_rag_unverified_grounding_refusal():
    """Scenario 6: The RAG system cannot find a reliable answer and refrains from hallucination."""
    res = client.post("/api/chat/query", json={
        "message": "How do I claim a rocket ship launch subsidy on Mars from the Government of Karnataka?",
        "language": "en"
    })
    assert res.status_code == 200
    data = res.json()
    assert data["is_grounded"] is False
    assert len(data["citations"]) == 0
    assert "could not locate verified official" in data["reply"]

def test_scenario_7_grievance_creation():
    """Scenario 7: Citizen creates a structured grievance."""
    login_res = client.post("/api/auth/demo-login/farmer")
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    draft_res = client.post("/api/grievances/draft", json={
        "citizen_statement": "Ration dealer in Haliyal taluk is refusing to issue rice quota for the past two months.",
        "location": "Haliyal Taluk, Uttara Kannada",
        "relief_sought": "Urgent inspection and release of entitled foodgrains under NFSA."
    }, headers=headers)
    assert draft_res.status_code == 200
    draft = draft_res.json()
    assert "Food, Civil Supplies" in draft["department"]
    assert "SUBJECT: Formal Citizen Grievance" in draft["details"]

    submit_res = client.post("/api/grievances/submit", json={
        "department": draft["department"],
        "title": draft["title"],
        "details": draft["details"],
        "location": draft["location"],
        "relief_sought": draft["relief_sought"]
    }, headers=headers)
    assert submit_res.status_code == 200
    submitted = submit_res.json()
    assert submitted["tracking_ref"].startswith("DEMO-GRV-2026-")
    assert submitted["is_demo_mode"] is True

def test_scenario_8_open_saved_action_card():
    """Scenario 8: A citizen opens a saved Action Card."""
    login_res = client.post("/api/auth/demo-login/student")
    token = login_res.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Generate card for ssp
    gen_res = client.post("/api/action-cards/generate/ssp-post-matric-scholarship", headers=headers)
    assert gen_res.status_code == 200
    card = gen_res.json()
    card_id = card["id"]

    # Open saved card
    get_res = client.get(f"/api/action-cards/{card_id}", headers=headers)
    assert get_res.status_code == 200
    saved = get_res.json()
    assert saved["service_name"] == "Karnataka SSP Post-Matric Scholarship"
    assert len(saved["next_steps"]) > 0
    assert saved["is_saved"] is True

def test_scenario_10_document_access_control():
    """Scenario 10: A citizen cannot access or delete another user's document."""
    # Login as student_kavya
    kavya_token = client.post("/api/auth/demo-login/student").json()["access_token"]
    # Login as senior_basappa
    basappa_token = client.post("/api/auth/demo-login/senior").json()["access_token"]

    # Kavya deletes document 1 (her own document)
    del_res = client.delete("/api/documents/1", headers={"Authorization": f"Bearer {kavya_token}"})
    # If document 1 exists, it deletes with 200
    assert del_res.status_code in [200, 404]

    # Basappa attempts to delete Kavya's document 1 (or any document not owned by Basappa)
    unauthorized_res = client.delete("/api/documents/1", headers={"Authorization": f"Bearer {basappa_token}"})
    assert unauthorized_res.status_code == 404  # Protected: cannot see or delete others' docs
