import json
from typing import Dict, Any, List, Optional
from app.models import SchemeRecord, EligibilityRule, CitizenProfile, DocumentRecord

class EligibilityResult:
    def __init__(
        self,
        scheme_id: int,
        scheme_name: str,
        department: str,
        status: str,
        conditions_satisfied: List[str],
        conditions_not_satisfied: List[str],
        missing_information: List[str],
        required_documents: List[str],
        available_documents: List[str],
        missing_documents: List[str],
        explanation: str,
        official_application_url: str,
        source_reference: str,
        last_verified_date: str
    ):
        self.scheme_id = scheme_id
        self.scheme_name = scheme_name
        self.department = department
        self.status = status  # "Potentially Eligible", "Not Eligible", "Insufficient Information"
        self.conditions_satisfied = conditions_satisfied
        self.conditions_not_satisfied = conditions_not_satisfied
        self.missing_information = missing_information
        self.required_documents = required_documents
        self.available_documents = available_documents
        self.missing_documents = missing_documents
        self.explanation = explanation
        self.official_application_url = official_application_url
        self.source_reference = source_reference
        self.last_verified_date = last_verified_date
        self.disclaimer = (
            "NOTICE: This assessment is an automated preliminary eligibility calculation based on verified "
            "rules and does not constitute an official government sanction or entitlement. "
            "Final approval is subject to document scrutiny by the competent government authority."
        )

    def to_dict(self) -> Dict[str, Any]:
        return {
            "scheme_id": self.scheme_id,
            "scheme_name": self.scheme_name,
            "department": self.department,
            "status": self.status,
            "conditions_satisfied": self.conditions_satisfied,
            "conditions_not_satisfied": self.conditions_not_satisfied,
            "missing_information": self.missing_information,
            "required_documents": self.required_documents,
            "available_documents": self.available_documents,
            "missing_documents": self.missing_documents,
            "explanation": self.explanation,
            "official_application_url": self.official_application_url,
            "source_reference": self.source_reference,
            "last_verified_date": self.last_verified_date,
            "disclaimer": self.disclaimer
        }

class DeterministicEligibilityEngine:
    @staticmethod
    def evaluate(
        scheme: SchemeRecord,
        rule: EligibilityRule,
        profile_data: Dict[str, Any],
        available_doc_types: Optional[List[str]] = None
    ) -> EligibilityResult:
        """
        Pure deterministic evaluation of government scheme criteria.
        Returns: 'Potentially Eligible', 'Not Eligible', or 'Insufficient Information'.
        """
        if available_doc_types is None:
            available_doc_types = []

        conditions_satisfied: List[str] = []
        conditions_not_satisfied: List[str] = []
        missing_information: List[str] = []

        # Parse rules
        allowed_categories = json.loads(rule.allowed_categories_json or "[]")
        allowed_occupations = json.loads(rule.allowed_occupations_json or "[]")
        required_docs = json.loads(rule.required_documents_json or "[]")
        special_conditions = json.loads(rule.special_conditions_json or "[]")

        # 1. State / Location Condition
        state_val = profile_data.get("state")
        if not state_val:
            missing_information.append("Domicile State: Needed to verify jurisdictional eligibility.")
        else:
            if rule.required_state and rule.required_state.lower() != "all india":
                if state_val.strip().lower() == rule.required_state.strip().lower():
                    conditions_satisfied.append(f"Resident of {rule.required_state}: Verified.")
                else:
                    conditions_not_satisfied.append(
                        f"State mismatch: Scheme requires domicile in {rule.required_state}, current state is {state_val}."
                    )
            else:
                conditions_satisfied.append("National Scheme: Open to residents of all Indian States and UTs.")

        # 2. Age Condition
        age_val = profile_data.get("age")
        if age_val is None:
            if rule.min_age is not None or rule.max_age is not None:
                missing_information.append("Age: Citizen age is required to evaluate age-bracket limits.")
        else:
            age_int = int(age_val)
            if rule.min_age is not None and age_int < rule.min_age:
                conditions_not_satisfied.append(
                    f"Minimum age criteria: Required >= {rule.min_age} years, current age is {age_int}."
                )
            elif rule.min_age is not None:
                conditions_satisfied.append(f"Minimum age condition: {age_int} years >= {rule.min_age} years satisfied.")

            if rule.max_age is not None and age_int > rule.max_age:
                conditions_not_satisfied.append(
                    f"Maximum age criteria: Required <= {rule.max_age} years, current age is {age_int}."
                )
            elif rule.max_age is not None:
                conditions_satisfied.append(f"Maximum age condition: {age_int} years <= {rule.max_age} years satisfied.")

        # 3. Income Condition
        income_val = profile_data.get("annual_income")
        if income_val is None:
            if rule.max_income is not None:
                missing_information.append("Annual Family Income: Required to evaluate income ceiling conditions.")
        else:
            income_flt = float(income_val)
            if rule.max_income is not None:
                if income_flt <= rule.max_income:
                    conditions_satisfied.append(
                        f"Annual income limit: ₹{income_flt:,.0f} is within ceiling of ₹{rule.max_income:,.0f}."
                    )
                else:
                    conditions_not_satisfied.append(
                        f"Annual income ceiling exceeded: Reported ₹{income_flt:,.0f} exceeds maximum allowed ₹{rule.max_income:,.0f}."
                    )

        # 4. Social Category Condition (SC/ST/OBC/General)
        category_val = profile_data.get("caste_category")
        if allowed_categories:
            if not category_val or category_val == "Not Specified":
                missing_information.append("Social Reservation Category: Required for scheme classification.")
            else:
                cat_match = any(c.lower() == category_val.strip().lower() for c in allowed_categories)
                if cat_match:
                    conditions_satisfied.append(
                        f"Category requirement satisfied: Citizen belongs to eligible category ({category_val})."
                    )
                else:
                    conditions_not_satisfied.append(
                        f"Category condition not met: Scheme is restricted to {', '.join(allowed_categories)}, citizen reported {category_val}."
                    )

        # 5. Occupation Condition
        occupation_val = profile_data.get("occupation")
        if allowed_occupations:
            if not occupation_val:
                missing_information.append(f"Occupation status: Required ({', '.join(allowed_occupations)}).")
            else:
                occ_match = any(o.lower() in occupation_val.strip().lower() for o in allowed_occupations)
                if occ_match:
                    conditions_satisfied.append(f"Eligible occupation: '{occupation_val}' matches scheme target.")
                else:
                    conditions_not_satisfied.append(
                        f"Occupation mismatch: Scheme is targeted for {', '.join(allowed_occupations)}, citizen listed '{occupation_val}'."
                    )

        # 6. Special conditions logic (e.g., student enrollment, landholding)
        for cond in special_conditions:
            cond_id = cond.get("id")
            if cond_id == "must_be_student":
                is_student = profile_data.get("is_student")
                if is_student is None:
                    missing_information.append("Student enrollment status: Required to verify candidate is an active student.")
                elif is_student:
                    conditions_satisfied.append("Student status: Enrolled in recognized post-matric course.")
                else:
                    conditions_not_satisfied.append("Student status: Candidate must be an enrolled student.")
            elif cond_id == "must_have_cultivable_land":
                land = profile_data.get("land_holding_acres")
                if land is None:
                    missing_information.append("Landholding details: Required to verify cultivable land in revenue records.")
                elif land > 0:
                    conditions_satisfied.append(f"Cultivable agricultural land: {land} acres registered in revenue records.")
                else:
                    conditions_not_satisfied.append("Landholding: Scheme requires cultivable landholding registered in revenue records.")
            elif cond_id == "no_other_pension":
                conditions_satisfied.append("Pension declaration: Must not receive benefits from other social security pensions.")

        # 7. Document Readiness Check
        available_docs = [doc for doc in required_docs if doc in available_doc_types]
        missing_docs = [doc for doc in required_docs if doc not in available_doc_types]

        # Determine Final Status
        if len(conditions_not_satisfied) > 0:
            status = "Not Eligible"
            explanation = (
                f"Based on statutory parameters, you currently do not satisfy {len(conditions_not_satisfied)} "
                f"mandatory requirement(s): {conditions_not_satisfied[0]}"
            )
        elif len(missing_information) > 0:
            status = "Insufficient Information"
            explanation = (
                f"We cannot confirm eligibility yet because {len(missing_information)} critical detail(s) are missing from your profile: "
                f"{', '.join([m.split(':')[0] for m in missing_information])}."
            )
        else:
            status = "Potentially Eligible"
            if len(missing_docs) == 0:
                explanation = "You meet all verified statutory criteria and have all required documents ready in your Seva Passport."
            else:
                explanation = (
                    f"You satisfy all verified statutory eligibility criteria! However, you still need to obtain/upload "
                    f"{len(missing_docs)} required document(s) before applying on the official portal."
                )

        return EligibilityResult(
            scheme_id=scheme.id,
            scheme_name=scheme.scheme_name,
            department=scheme.department,
            status=status,
            conditions_satisfied=conditions_satisfied,
            conditions_not_satisfied=conditions_not_satisfied,
            missing_information=missing_information,
            required_documents=required_docs,
            available_documents=available_docs,
            missing_documents=missing_docs,
            explanation=explanation,
            official_application_url=scheme.official_url,
            source_reference=scheme.source_reference,
            last_verified_date=scheme.last_verified_date
        )
