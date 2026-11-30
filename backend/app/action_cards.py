import json
from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session
from app.models import SevaActionCard, SchemeRecord, User, DocumentRecord
from app.eligibility_engine import DeterministicEligibilityEngine

class ActionCardService:
    @staticmethod
    def generate_card_for_scheme(
        user: User,
        scheme: SchemeRecord,
        db: Session
    ) -> SevaActionCard:
        """
        Synthesize a structured Action Card for a citizen profile & target scheme.
        """
        # Fetch available docs from citizen's Seva Passport
        stored_docs = db.query(DocumentRecord).filter(DocumentRecord.user_id == user.id).all()
        available_doc_types = [d.document_type for d in stored_docs]

        profile_data = {}
        if user.profile:
            profile_data = {
                "state": user.profile.state,
                "district": user.profile.district,
                "age": user.profile.age,
                "annual_income": user.profile.annual_income,
                "caste_category": user.profile.caste_category,
                "occupation": user.profile.occupation,
                "is_student": user.profile.is_student,
                "land_holding_acres": user.profile.land_holding_acres
            }

        rule = scheme.rules
        eligibility = DeterministicEligibilityEngine.evaluate(
            scheme=scheme,
            rule=rule,
            profile_data=profile_data,
            available_doc_types=available_doc_types
        )

        # Build next actionable steps
        next_steps = []
        if eligibility.missing_information:
            next_steps.append(f"Step 1: Complete your citizen profile: Add {', '.join([m.split(':')[0] for m in eligibility.missing_information])}.")
        if eligibility.missing_documents:
            next_steps.append(f"Step 2: Upload missing required documents ({', '.join(eligibility.missing_documents)}) to your Seva Passport.")
        next_steps.append(f"Step 3: Log in to the official portal: {scheme.official_url}.")
        next_steps.append("Step 4: Enter your document acknowledgment/RD numbers and submit the official form.")
        next_steps.append("Step 5: Track your Sakala acknowledgement number via Jan Setu Grievance/Tracking.")

        # Compute progress percentage
        progress = 20
        if eligibility.status == "Potentially Eligible":
            progress += 30
        if len(eligibility.required_documents) > 0:
            doc_ratio = len(eligibility.available_documents) / len(eligibility.required_documents)
            progress += int(doc_ratio * 40)
        progress = min(progress, 95)

        citations = [
            {
                "source_name": scheme.source_reference,
                "department": scheme.department,
                "official_url": scheme.official_url,
                "verified_date": scheme.last_verified_date
            }
        ]

        action_card = SevaActionCard(
            user_id=user.id,
            scheme_id=scheme.id,
            service_name=scheme.scheme_name,
            eligibility_status=eligibility.status,
            eligibility_details_json=json.dumps(eligibility.to_dict()),
            available_docs_json=json.dumps(eligibility.available_documents),
            missing_docs_json=json.dumps(eligibility.missing_documents),
            next_steps_json=json.dumps(next_steps),
            official_url=scheme.official_url,
            citations_json=json.dumps(citations),
            progress_percent=progress,
            is_saved=True
        )

        db.add(action_card)
        db.commit()
        db.refresh(action_card)
        return action_card

    @staticmethod
    def format_card_out(card: SevaActionCard) -> Dict[str, Any]:
        return {
            "id": card.id,
            "user_id": card.user_id,
            "scheme_id": card.scheme_id,
            "service_name": card.service_name,
            "eligibility_status": card.eligibility_status,
            "eligibility_details": json.loads(card.eligibility_details_json or "{}"),
            "available_docs": json.loads(card.available_docs_json or "[]"),
            "missing_docs": json.loads(card.missing_docs_json or "[]"),
            "next_steps": json.loads(card.next_steps_json or "[]"),
            "official_url": card.official_url,
            "citations": json.loads(card.citations_json or "[]"),
            "progress_percent": card.progress_percent,
            "is_saved": card.is_saved,
            "created_at": card.created_at.isoformat() if card.created_at else "",
            "updated_at": card.updated_at.isoformat() if card.updated_at else ""
        }
