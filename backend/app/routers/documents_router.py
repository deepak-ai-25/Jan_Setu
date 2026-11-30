import os
import json
import uuid
from typing import Optional, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models import User, CitizenProfile, DocumentRecord, SchemeRecord
from app.schemas import DocumentConfirmation
from app.auth import get_current_user, get_current_user_optional, get_or_create_guest_user
from app.document_ocr import DocumentIntelligence
from app.config import settings

router = APIRouter(prefix="/api/documents", tags=["Smart Document Intelligence & OCR"])

def sync_extracted_data_to_profile(user: User, doc_type: str, extracted_data: Dict[str, Any], db: Session):
    """
    Directly synchronizes OCR-extracted document fields into the citizen profile so that
    both the document vault and the Seva Passport always show 100% identical data.
    """
    if not user:
        return
    profile = user.profile
    if not profile:
        profile = CitizenProfile(
            user_id=user.id,
            full_name=user.username,
            preferred_language="en",
            state="Karnataka"
        )
        db.add(profile)
        db.flush()

    updated = False

    # 1. Applicant Name
    if extracted_data.get("applicant_name"):
        name_str = str(extracted_data["applicant_name"]).strip()
        if name_str and name_str.lower() not in ["none", "null", "n/a", ""]:
            profile.full_name = name_str
            updated = True

    # 2. Annual Income
    if "annual_income" in extracted_data and extracted_data["annual_income"] is not None:
        try:
            val = float(str(extracted_data["annual_income"]).replace(",", "").strip())
            profile.annual_income = val
            updated = True
        except (ValueError, TypeError):
            pass

    # 3. Caste Category
    c_val = extracted_data.get("caste_category") or extracted_data.get("caste")
    if c_val:
        cat_str = str(c_val).strip()
        if cat_str and cat_str.lower() not in ["none", "null", "n/a"]:
            profile.caste_category = cat_str
            updated = True

    # 4. Gender
    if extracted_data.get("gender"):
        g_str = str(extracted_data["gender"]).strip()
        if g_str and g_str.lower() not in ["none", "null", "n/a"]:
            profile.gender = g_str
            updated = True

    # 5. District
    if extracted_data.get("district"):
        d_str = str(extracted_data["district"]).strip()
        if d_str and d_str.lower() not in ["none", "null", "n/a"]:
            profile.district = d_str
            updated = True

    # 6. Ration Card Type
    if extracted_data.get("card_type") or extracted_data.get("ration_card_type"):
        ct_raw = str(extracted_data.get("card_type") or extracted_data.get("ration_card_type")).lower()
        if "bpl" in ct_raw or "phh" in ct_raw:
            profile.ration_card_type = "BPL"
        elif "aay" in ct_raw:
            profile.ration_card_type = "AAY"
        elif "apl" in ct_raw or "nphh" in ct_raw:
            profile.ration_card_type = "APL"
        else:
            profile.ration_card_type = str(extracted_data.get("card_type") or extracted_data.get("ration_card_type")).strip()
        updated = True

    # 7. Age or DOB
    if "age" in extracted_data and extracted_data["age"] is not None:
        try:
            profile.age = int(extracted_data["age"])
            updated = True
        except (ValueError, TypeError):
            pass
    elif extracted_data.get("dob") or extracted_data.get("date_of_birth"):
        import re
        dob_str = str(extracted_data.get("dob") or extracted_data.get("date_of_birth"))
        yr_match = re.search(r'\b(19\d{2}|20[0-2]\d)\b', dob_str)
        if yr_match:
            try:
                birth_year = int(yr_match.group(1))
                from datetime import datetime
                curr_year = datetime.now().year
                calc_age = curr_year - birth_year
                if 1 <= calc_age <= 120:
                    profile.age = calc_age
                    updated = True
            except Exception:
                pass

    if updated:
        db.commit()
        db.refresh(profile)

def resync_profile_from_remaining_docs(user: User, db: Session):
    """
    Recalculates profile attributes from all remaining stored documents for this user.
    """
    if not user:
        return
    docs = db.query(DocumentRecord).filter(DocumentRecord.user_id == user.id).order_by(DocumentRecord.uploaded_at.asc()).all()
    if not user.profile:
        user_profile = CitizenProfile(user_id=user.id, full_name=user.username, state="Karnataka")
        db.add(user_profile)
        db.commit()
        db.refresh(user)

    for d in docs:
        if d.extracted_data_json:
            try:
                fields = json.loads(d.extracted_data_json)
                sync_extracted_data_to_profile(user, d.document_type, fields, db)
            except Exception:
                pass

@router.get("/history")
def get_upload_history(
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    """
    Returns list of all uploaded and verified documents for the authenticated citizen or guest.
    """
    active_user = current_user or get_or_create_guest_user(db)
    docs = db.query(DocumentRecord).filter(
        DocumentRecord.user_id == active_user.id
    ).order_by(DocumentRecord.uploaded_at.desc()).all()

    history = []
    for d in docs:
        extracted = {}
        if d.extracted_data_json:
            try:
                extracted = json.loads(d.extracted_data_json)
            except Exception:
                pass

        file_url = f"/static/uploads/{os.path.basename(d.file_path)}" if d.file_path else ""

        history.append({
            "id": d.id,
            "document_type": d.document_type,
            "document_type_label": DocumentIntelligence.DOCUMENT_TYPES.get(d.document_type, d.document_type),
            "original_filename": d.original_filename,
            "file_path": d.file_path,
            "file_url": file_url,
            "file_size_bytes": d.file_size_bytes,
            "verification_status": d.verification_status,
            "confidence_score": d.confidence_score,
            "is_pii_masked": d.is_pii_masked,
            "consent_for_reuse": d.consent_for_reuse,
            "uploaded_at": d.uploaded_at.isoformat() if d.uploaded_at else "",
            "extracted_text": d.extracted_text or "",
            "extracted_data": extracted,
            "masked_preview": {
                k: DocumentIntelligence.mask_pii(str(v)) for k, v in extracted.items()
            }
        })

    return {"history": history, "count": len(history)}

@router.post("/upload")
async def upload_and_analyze(
    file: UploadFile = File(...),
    target_scheme_id: Optional[int] = Form(None),
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    """
    Accepts PDF, JPG, JPEG, PNG, WEBP.
    Performs OCR extraction, identifies document type, masks PII, extracts fields,
    AND automatically stores the document record in the database for instant history and tracking.
    """
    active_user = current_user or get_or_create_guest_user(db)

    try:
        # 1. Validate extension
        filename = file.filename or "uploaded_doc"
        ext = os.path.splitext(filename)[1].lower()
        allowed_exts = [".pdf", ".jpg", ".jpeg", ".png", ".webp"]
        if ext not in allowed_exts:
            raise HTTPException(
                status_code=400,
                detail=f"Unsupported format '{ext}'. Accepted formats: PDF, JPG, JPEG, PNG, WEBP."
            )

        # 2. Save file to uploads directory
        unique_name = f"{uuid.uuid4().hex[:12]}_{filename}"
        saved_path = os.path.join(settings.UPLOAD_DIR, unique_name)

        content = await file.read()
        if len(content) > settings.MAX_UPLOAD_SIZE_MB * 1024 * 1024:
            raise HTTPException(
                status_code=400,
                detail=f"File exceeds maximum allowed size of {settings.MAX_UPLOAD_SIZE_MB}MB."
            )

        # Ensure upload directory exists
        os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

        with open(saved_path, "wb") as f:
            f.write(content)

        print(f"[DocumentUpload] File saved: {saved_path}, size: {len(content)} bytes")

        # 3. Real Text Extraction with OCR
        try:
            extracted_text = DocumentIntelligence.extract_text_from_file(saved_path, file.content_type or "")
            print(f"[DocumentUpload] OCR completed. Extracted text length: {len(extracted_text)}")
        except Exception as ocr_error:
            print(f"[DocumentUpload] OCR error: {ocr_error}")
            extracted_text = f"[OCR Error: {str(ocr_error)}]"

        # 4. Classification & Structured Field Extraction
        doc_type = DocumentIntelligence.classify_document(extracted_text, filename)
        extracted_fields = DocumentIntelligence.extract_structured_fields(doc_type, extracted_text)
        print(f"[DocumentUpload] Document classified as: {doc_type}")

        # 5. Target scheme comparison if scheme_id provided
        target_scheme = None
        if target_scheme_id:
            target_scheme = db.query(SchemeRecord).filter(SchemeRecord.id == target_scheme_id).first()

        report = DocumentIntelligence.generate_completeness_report(
            doc_type=doc_type,
            extracted_fields=extracted_fields,
            target_scheme=target_scheme
        )

        # 6. AUTOMATICALLY STORE IN DATABASE:
        # Save DocumentRecord directly so data is persisted and appears immediately in upload history!
        doc_record = DocumentRecord(
            user_id=active_user.id,
            document_type=doc_type,
            original_filename=filename,
            file_path=saved_path,
            file_size_bytes=len(content),
            mime_type=file.content_type or "application/octet-stream",
            extracted_text=extracted_text,
            extracted_data_json=json.dumps(extracted_fields),
            verification_status="Verified in Uploads Vault",
            confidence_score=report.get("confidence_score", 0.95),
            is_pii_masked=True,
            consent_for_reuse=True
        )
        db.add(doc_record)
        db.commit()
        db.refresh(doc_record)

        # Synchronize extracted data directly to citizen profile so Seva Passport matches immediately
        sync_extracted_data_to_profile(active_user, doc_type, extracted_fields, db)

        file_url = f"/static/uploads/{unique_name}"

        return {
            "document_id": doc_record.id,
            "temporary_file_path": saved_path,
            "file_url": file_url,
            "original_filename": filename,
            "file_size_bytes": len(content),
            "mime_type": file.content_type,
            "detected_doc_type": doc_type,
            "extracted_text_snippet": extracted_text[:500] if extracted_text else "",
            "extracted_fields": extracted_fields,
            "completeness_report": report,
            "verification_status": doc_record.verification_status,
            "is_stored": True
        }

    except HTTPException:
        raise
    except Exception as e:
        print(f"[DocumentUpload] Unexpected error: {e}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=500,
            detail=f"Document upload and analysis failed: {str(e)}"
        )

@router.get("/{document_id}")
def get_document_by_id(
    document_id: int,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    """
    Retrieve single document record with full OCR data, masked fields, and file URL.
    """
    active_user = current_user or get_or_create_guest_user(db)
    doc = db.query(DocumentRecord).filter(
        DocumentRecord.id == document_id,
        DocumentRecord.user_id == active_user.id
    ).first()

    if not doc:
        raise HTTPException(status_code=404, detail="Document not found or unauthorized.")

    extracted = {}
    if doc.extracted_data_json:
        try:
            extracted = json.loads(doc.extracted_data_json)
        except Exception:
            pass

    file_url = f"/static/uploads/{os.path.basename(doc.file_path)}" if doc.file_path else ""

    return {
        "id": doc.id,
        "document_type": doc.document_type,
        "document_type_label": DocumentIntelligence.DOCUMENT_TYPES.get(doc.document_type, doc.document_type),
        "original_filename": doc.original_filename,
        "file_path": doc.file_path,
        "file_url": file_url,
        "file_size_bytes": doc.file_size_bytes,
        "mime_type": doc.mime_type,
        "verification_status": doc.verification_status,
        "confidence_score": doc.confidence_score,
        "is_pii_masked": doc.is_pii_masked,
        "consent_for_reuse": doc.consent_for_reuse,
        "uploaded_at": doc.uploaded_at.isoformat() if doc.uploaded_at else "",
        "extracted_text": doc.extracted_text or "",
        "extracted_data": extracted,
        "masked_preview": {
            k: DocumentIntelligence.mask_pii(str(v)) for k, v in extracted.items()
        }
    }

@router.put("/{document_id}")
def update_document(
    document_id: int,
    payload: Dict[str, Any],
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    """
    Update extracted fields, document category, or consent for an existing stored document.
    """
    active_user = current_user or get_or_create_guest_user(db)
    doc = db.query(DocumentRecord).filter(
        DocumentRecord.id == document_id,
        DocumentRecord.user_id == active_user.id
    ).first()

    if not doc:
        raise HTTPException(status_code=404, detail="Document not found or unauthorized.")

    if "extracted_data" in payload and isinstance(payload["extracted_data"], dict):
        doc.extracted_data_json = json.dumps(payload["extracted_data"])
        sync_extracted_data_to_profile(active_user, doc.document_type, payload["extracted_data"], db)
    if "document_type" in payload:
        doc.document_type = payload["document_type"]
    if "verification_status" in payload:
        doc.verification_status = payload["verification_status"]
    if "consent_for_reuse" in payload:
        doc.consent_for_reuse = bool(payload["consent_for_reuse"])

    db.commit()
    db.refresh(doc)
    return {
        "message": "Document record updated successfully.",
        "document_id": doc.id,
        "verification_status": doc.verification_status
    }

@router.post("/confirm")
def confirm_and_save_to_passport(
    payload: DocumentConfirmation,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    """
    Citizen confirms or adjusts extracted fields and voluntarily saves to Seva Passport with consent.
    Updates existing record if already stored, or creates new record.
    """
    active_user = current_user or get_or_create_guest_user(db)
    temp_path = payload.temporary_file_path or ""
    orig_name = payload.original_filename or f"{payload.document_type}.pdf"

    file_size = 0
    if temp_path and os.path.exists(temp_path):
        file_size = os.path.getsize(temp_path)

    # Check if this file was already stored during the initial upload step
    existing_doc = None
    if temp_path:
        existing_doc = db.query(DocumentRecord).filter(
            DocumentRecord.file_path == temp_path,
            DocumentRecord.user_id == active_user.id
        ).first()

    if existing_doc:
        existing_doc.document_type = payload.document_type
        existing_doc.extracted_data_json = json.dumps(payload.extracted_data)
        existing_doc.verification_status = "Verified in Seva Passport"
        existing_doc.consent_for_reuse = payload.consent_for_reuse
        db.commit()
        db.refresh(existing_doc)
        doc_record = existing_doc
    else:
        doc_record = DocumentRecord(
            user_id=active_user.id,
            document_type=payload.document_type,
            original_filename=orig_name,
            file_path=temp_path,
            file_size_bytes=file_size,
            extracted_data_json=json.dumps(payload.extracted_data),
            verification_status="Verified in Seva Passport",
            confidence_score=0.95,
            is_pii_masked=True,
            consent_for_reuse=payload.consent_for_reuse
        )
        db.add(doc_record)
        db.commit()
        db.refresh(doc_record)

    # Synchronize confirmed extracted data directly to citizen profile
    sync_extracted_data_to_profile(active_user, payload.document_type, payload.extracted_data, db)

    return {
        "message": "Document successfully stored in your Jan Setu Seva Passport.",
        "document_id": doc_record.id,
        "document_type": doc_record.document_type,
        "consent_recorded": payload.consent_for_reuse
    }

@router.post("/delete-temp")
def delete_temp_file(
    temporary_file_path: str = Form(...),
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    """
    Deletes an unconfirmed temporary uploaded file and any associated record.
    """
    active_user = current_user or get_or_create_guest_user(db)

    # Also clean up from DB if it was created
    if temporary_file_path:
        db.query(DocumentRecord).filter(
            DocumentRecord.file_path == temporary_file_path,
            DocumentRecord.user_id == active_user.id
        ).delete()
        db.commit()
        resync_profile_from_remaining_docs(active_user, db)

    if temporary_file_path and os.path.exists(temporary_file_path):
        norm_temp = os.path.normpath(temporary_file_path)
        norm_dir = os.path.normpath(settings.UPLOAD_DIR)
        if norm_temp.startswith(norm_dir):
            try:
                os.remove(temporary_file_path)
            except Exception:
                pass
    return {"message": "Temporary upload discarded successfully."}

@router.delete("/{document_id}")
def delete_document(
    document_id: int,
    current_user: Optional[User] = Depends(get_current_user_optional),
    db: Session = Depends(get_db)
):
    """
    Permanently delete stored document from citizen's Seva Passport and disk.
    """
    active_user = current_user or get_or_create_guest_user(db)
    doc = db.query(DocumentRecord).filter(
        DocumentRecord.id == document_id,
        DocumentRecord.user_id == active_user.id
    ).first()

    if not doc:
        raise HTTPException(status_code=404, detail="Document not found or unauthorized.")

    # Remove physical file if exists
    if doc.file_path and os.path.exists(doc.file_path):
        try:
            os.remove(doc.file_path)
        except Exception:
            pass

    db.delete(doc)
    db.commit()

    # Recalculate profile fields from remaining documents
    resync_profile_from_remaining_docs(active_user, db)

    return {"message": "Document successfully and permanently deleted from Seva Passport."}
