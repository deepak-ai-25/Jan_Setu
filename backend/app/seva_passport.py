import os
import json
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from app.models import DocumentRecord, ConsentRecord, User
from app.document_ocr import DocumentIntelligence

class SevaPassportManager:
    @staticmethod
    def get_passport_summary(user: User, db: Session) -> Dict[str, Any]:
        """
        Return the Seva Passport status, verified parameters, stored documents, and active consents.
        Synchronizes verified document OCR data directly with citizen profile so both are 100% identical.
        """
        docs = db.query(DocumentRecord).filter(DocumentRecord.user_id == user.id).order_by(DocumentRecord.uploaded_at.desc()).all()
        consents = db.query(ConsentRecord).filter(
            ConsentRecord.user_id == user.id,
            ConsentRecord.granted == True
        ).all()

        # Collect verified parameters from stored documents
        verified_params = {}
        doc_list = []
        for d in docs:
            extracted = {}
            if d.extracted_data_json:
                try:
                    extracted = json.loads(d.extracted_data_json)
                    for k, v in extracted.items():
                        if v and k not in verified_params:
                            verified_params[k] = v
                except Exception:
                    pass

            file_url = f"/static/uploads/{os.path.basename(d.file_path)}" if d.file_path else ""

            doc_list.append({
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

        # Ensure user profile is synchronized with verified parameters from OCR documents
        if user.profile and verified_params:
            updated = False
            if verified_params.get("applicant_name"):
                name_str = str(verified_params["applicant_name"]).strip()
                if name_str and name_str.lower() not in ["none", "null", "n/a", ""] and user.profile.full_name != name_str:
                    user.profile.full_name = name_str
                    updated = True
            if "annual_income" in verified_params and verified_params["annual_income"] is not None:
                try:
                    inc_val = float(str(verified_params["annual_income"]).replace(",", "").strip())
                    if user.profile.annual_income != inc_val:
                        user.profile.annual_income = inc_val
                        updated = True
                except Exception:
                    pass
            c_cat = verified_params.get("caste_category") or verified_params.get("caste")
            if c_cat and user.profile.caste_category != str(c_cat):
                user.profile.caste_category = str(c_cat)
                updated = True
            if verified_params.get("gender") and user.profile.gender != str(verified_params["gender"]):
                user.profile.gender = str(verified_params["gender"])
                updated = True
            if verified_params.get("district") and user.profile.district != str(verified_params["district"]):
                user.profile.district = str(verified_params["district"])
                updated = True
            if "age" in verified_params and verified_params["age"] is not None:
                try:
                    a_val = int(verified_params["age"])
                    if user.profile.age != a_val:
                        user.profile.age = a_val
                        updated = True
                except Exception:
                    pass
            rc_val = verified_params.get("card_type") or verified_params.get("ration_card_type")
            if rc_val:
                ct = str(rc_val).lower()
                r_type = "BPL" if ("bpl" in ct or "phh" in ct) else ("AAY" if "aay" in ct else "APL")
                if user.profile.ration_card_type != r_type:
                    user.profile.ration_card_type = r_type
                    updated = True
            if updated:
                db.commit()
                db.refresh(user.profile)

        active_consents = [
            {
                "id": c.id,
                "data_scope": c.data_scope,
                "purpose": c.purpose,
                "granted_at": c.granted_at.isoformat() if c.granted_at else ""
            }
            for c in consents
        ]

        citizen_name = (verified_params.get("applicant_name") 
                        or (user.profile.full_name if user.profile else user.username))

        annual_income = (verified_params.get("annual_income")
                         if verified_params.get("annual_income") is not None
                         else (user.profile.annual_income if user.profile else 0.0))

        caste_category = (verified_params.get("caste_category") or verified_params.get("caste")
                          or (user.profile.caste_category if user.profile else ""))

        district = (verified_params.get("district")
                    or (user.profile.district if user.profile else ""))

        age = (verified_params.get("age")
               or (user.profile.age if user.profile else None))

        gender = (verified_params.get("gender")
                  or (user.profile.gender if user.profile else ""))

        ration_card_type = (verified_params.get("card_type") or verified_params.get("ration_card_type")
                            or (user.profile.ration_card_type if user.profile else ""))

        return {
            "passport_id": f"PASSPORT-IND-{user.id:06d}",
            "citizen_name": citizen_name,
            "preferred_language": user.profile.preferred_language if user.profile else "en",
            "state": user.profile.state if user.profile else "Karnataka",
            "district": district,
            "annual_income": annual_income,
            "caste_category": caste_category,
            "age": age,
            "gender": gender,
            "ration_card_type": ration_card_type,
            "land_holding_acres": user.profile.land_holding_acres if user.profile else 0.0,
            "verified_parameters": verified_params,
            "documents_count": len(docs),
            "stored_documents": doc_list,
            "active_consents": active_consents,
            "disclaimer": (
                "SEVA PASSPORT NOTICE: This is a private, citizen-controlled digital assistance profile to facilitate "
                "service navigation. It is NOT an official government identity document. No raw Aadhaar numbers or "
                "biometrics are ever stored. Documents can be permanently deleted at any time."
            )
        }

    @staticmethod
    def record_consent(
        user: User,
        data_scope: str,
        purpose: str,
        granted: bool,
        db: Session
    ) -> ConsentRecord:
        record = ConsentRecord(
            user_id=user.id,
            data_scope=data_scope,
            purpose=purpose,
            granted=granted
        )
        db.add(record)
        db.commit()
        db.refresh(record)
        return record

    @staticmethod
    def delete_document(user: User, document_id: int, db: Session) -> bool:
        doc = db.query(DocumentRecord).filter(
            DocumentRecord.id == document_id,
            DocumentRecord.user_id == user.id
        ).first()
        if not doc:
            return False
        
        db.delete(doc)
        db.commit()
        return True
