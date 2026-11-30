import datetime
import json
import random
from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session
from app.models import GrievanceRecord, User

class GrievanceIntelligence:
    DEPARTMENT_PORTALS = {
        "Food, Civil Supplies and Consumer Affairs": {
            "name": "Ahara IPGRS (Public Grievance Redressal System)",
            "portal_url": "https://ahara.kar.nic.in/ipgrs",
            "toll_free": "1967",
            "act": "National Food Security Act (NFSA) 2013 & Karnataka Sakala Services Act"
        },
        "Social Welfare & Backward Classes": {
            "name": "Social Welfare Department Grievance Cell",
            "portal_url": "https://sw.kar.nic.in",
            "toll_free": "1902",
            "act": "Karnataka State Scholarship Transparency Rules & Sakala 2011"
        },
        "Revenue Department": {
            "name": "Janaspandana Integrated Grievance Portal",
            "portal_url": "https://janaspandana.karnataka.gov.in",
            "toll_free": "080-22230282",
            "act": "Karnataka Land Revenue Act & Sakala Guarantee of Services"
        },
        "Panchayati Raj & Rural Development": {
            "name": "e-Swathu / Grama One Citizen Grievances",
            "portal_url": "https://rdpr.karnataka.gov.in",
            "toll_free": "1800-425-8666",
            "act": "Karnataka Gram Swaraj and Panchayat Raj Act"
        }
    }

    @classmethod
    def draft_structured_complaint(
        cls,
        citizen_statement: str,
        department: Optional[str] = None,
        location: Optional[str] = None,
        incident_date: Optional[str] = None,
        relief_sought: Optional[str] = None,
        citizen_name: str = "Citizen"
    ) -> Dict[str, Any]:
        """
        Synthesize citizen statement into a formal, structured public grievance letter.
        """
        # Department inference if not provided
        statement_lower = citizen_statement.lower()
        if not department or department == "Auto-Detect":
            if any(k in statement_lower for k in ["ration", "grain", "rice", "dealer", "fair price", "shop", "ಪಡಿತರ", "ಅಕ್ಕಿ"]):
                department = "Food, Civil Supplies and Consumer Affairs"
            elif any(k in statement_lower for k in ["scholarship", "ssp", "welfare", "college", "fee", "ಹಾಸ್ಟೆಲ್"]):
                department = "Social Welfare & Backward Classes"
            elif any(k in statement_lower for k in ["pension", "sandhya suraksha", "tahsildar", "rtc", "bhoomi", "revenue", "ಖಾತೆ"]):
                department = "Revenue Department"
            else:
                department = "Revenue Department"

        dept_meta = cls.DEPARTMENT_PORTALS.get(department, cls.DEPARTMENT_PORTALS["Revenue Department"])
        incident_dt = incident_date or datetime.date.today().strftime("%d-%m-%Y")
        loc_str = location or "Jurisdictional Taluk / Gram Panchayat"
        relief = relief_sought or "Immediate inquiry, restoration of entitled public service benefit, and action under Sakala timeline."

        title = f"Grievance regarding irregular service delivery in {department} at {loc_str}"

        formal_body = (
            f"TO:\n"
            f"The Grievance Redressal Officer / Competent Authority,\n"
            f"Department of {department},\n"
            f"Government of Karnataka / Local Administration.\n\n"
            f"SUBJECT: Formal Citizen Grievance regarding {title}\n\n"
            f"RESPECTED SIR / MADAM,\n\n"
            f"I, {citizen_name}, resident of {loc_str}, hereby submit this formal grievance regarding public service deficiency:\n\n"
            f"1. INCIDENT & FACTS:\n"
            f"{citizen_statement.strip()}\n\n"
            f"2. DATE OF OCCURRENCE / NOTICE: {incident_dt}\n"
            f"3. LOCATION OF GRIEVANCE: {loc_str}\n"
            f"4. APPLICABLE STATUTORY CITIZEN CHARTER:\n"
            f"Governed under the provisions of the {dept_meta['act']}.\n\n"
            f"5. SPECIFIC RELIEF SOUGHT:\n"
            f"{relief}\n\n"
            f"I request that this matter be inquired into urgently and that a formal acknowledgement reference be issued.\n\n"
            f"Sincerely,\n"
            f"{citizen_name}"
        )

        return {
            "department": department,
            "title": title,
            "details": formal_body,
            "location": loc_str,
            "incident_date": incident_dt,
            "relief_sought": relief,
            "portal_info": dept_meta,
            "disclaimer_notice": "DEMO NOTICE: In this demonstration platform, grievance tracking is simulated. Real submissions require direct routing to state IPGRS/CPGRAMS."
        }

    @classmethod
    def submit_and_track(
        cls,
        user: User,
        data: Dict[str, Any],
        db: Session
    ) -> GrievanceRecord:
        """
        Record grievance draft and generate simulated tracking in demo mode.
        """
        # Reference formatted clearly with DEMO prefix to avoid pretending it is official
        tracking_ref = f"DEMO-GRV-2026-{random.randint(100000, 999999)}"

        now = datetime.datetime.utcnow()
        timeline = [
            {
                "status": "Complaint Formulated",
                "timestamp": now.strftime("%Y-%m-%d %H:%M"),
                "remarks": "Structured citizen complaint created via Jan Setu Grievance Intelligence."
            },
            {
                "status": "Transferred to Jurisdictional Officer (Simulated)",
                "timestamp": now.strftime("%Y-%m-%d %H:%M"),
                "remarks": f"Assigned to Taluk Redressal Officer, {data.get('department')}."
            }
        ]

        grievance = GrievanceRecord(
            tracking_ref=tracking_ref,
            user_id=user.id,
            department=data.get("department", "Public Services"),
            title=data.get("title", "Citizen Public Service Grievance"),
            details=data.get("details", ""),
            location=data.get("location"),
            incident_date=data.get("incident_date"),
            relief_sought=data.get("relief_sought", ""),
            status="Under Review (Simulated)",
            status_timeline_json=json.dumps(timeline),
            official_portal_url=data.get("portal_info", {}).get("portal_url", "https://janaspandana.karnataka.gov.in"),
            is_demo_mode=True,
            disclaimer_notice="DEMO MODE: Simulated grievance reference for product evaluation. Official filing requires State IPGRS/Janaspandana."
        )

        db.add(grievance)
        db.commit()
        db.refresh(grievance)
        return grievance

    @staticmethod
    def format_grievance_out(grv: GrievanceRecord) -> Dict[str, Any]:
        return {
            "id": grv.id,
            "tracking_ref": grv.tracking_ref,
            "user_id": grv.user_id,
            "department": grv.department,
            "title": grv.title,
            "details": grv.details,
            "location": grv.location,
            "incident_date": grv.incident_date,
            "relief_sought": grv.relief_sought,
            "status": grv.status,
            "status_timeline": json.loads(grv.status_timeline_json or "[]"),
            "official_portal_url": grv.official_portal_url,
            "is_demo_mode": grv.is_demo_mode,
            "disclaimer_notice": grv.disclaimer_notice,
            "created_at": grv.created_at.isoformat() if grv.created_at else "",
            "updated_at": grv.updated_at.isoformat() if grv.updated_at else ""
        }
