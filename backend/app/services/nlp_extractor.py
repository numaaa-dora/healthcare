import re
from typing import Dict, Any, Optional
from app.services.deduplication import normalize_text

HOSPITAL_KEYWORDS = [
    "Hospital", "Hospitals", "Institute", "Medical Centre", "Medical Center",
    "Clinic", "Diagnostics", "Labs", "Laboratory", "Pathology", "Healthcare", "Cancer Centre"
]

THERAPEUTIC_KEYWORDS = {
    "Oncology": ["oncology", "cancer", "chemotherapy", "tumor", "biologics", "carcinoma", "hematology"],
    "Cardiology": ["cardiology", "cardiac", "heart", "stent", "angioplasty", "hypertension", "cath lab"],
    "Diagnostics": ["diagnostics", "pathology", "pcr", "reagent", "analyzer", "biochemistry", "ivd", "testing kit"],
    "Vaccines": ["vaccine", "immunization", "biologicals", "cold-chain", "booster", "serum"],
    "Nephrology": ["nephrology", "dialysis", "kidney", "renal"],
    "Neurology": ["neurology", "neuro", "stroke", "brain"]
}

TERRITORY_KEYWORDS = {
    "Bengaluru Urban": ["bengaluru", "bangalore", "karnataka", "whitefield", "koramangala", "indiranagar"],
    "Mumbai Metro": ["mumbai", "bombay", "thane", "navi mumbai", "maharashtra", "bandra", "parel"],
    "Delhi NCR": ["delhi", "gurugram", "gurgaon", "noida", "ghaziabad", "faridabad", "new delhi"],
    "Hyderabad": ["hyderabad", "telangana", "secunderabad", "hitech city", "gachibowli"],
    "Chennai": ["chennai", "madras", "tamil nadu", "adoni", "annanagar", "greams"],
    "Ahmedabad": ["ahmedabad", "gujarat", "gandhinagar", "vadodara"],
    "Pune": ["pune", "pcmc", "shivajinagar", "kothrud"]
}

class NLPExtractor:
    """
    Parses unstructured text from business cards, emails, transcripts, or notes
    into structured life-sciences lead attributes.
    """

    @staticmethod
    def extract_from_text(raw_text: str) -> Dict[str, Any]:
        text = raw_text.strip()
        lines = [line.strip() for line in text.split("\n") if line.strip()]

        # 1. Email extraction
        email_match = re.search(r"[\w\.-]+@[\w\.-]+\.\w+", text)
        email = email_match.group(0).lower() if email_match else ""

        # 2. Phone extraction
        phone_match = re.search(r"(\+?91[\-\s]?)?[6789]\d{9}", text)
        phone = phone_match.group(0) if phone_match else ""

        # 3. Therapeutic area
        lower_text = text.lower()
        therapeutic_area = "Oncology" # default
        for area, kw_list in THERAPEUTIC_KEYWORDS.items():
            if any(kw in lower_text for kw in kw_list):
                therapeutic_area = area
                break

        # 4. Territory & City
        territory = "Bengaluru Urban"
        city = "Bengaluru"
        state = "Karnataka"

        for terr, kw_list in TERRITORY_KEYWORDS.items():
            if any(kw in lower_text for kw in kw_list):
                territory = terr
                if "Bengaluru" in terr:
                    city, state = "Bengaluru", "Karnataka"
                elif "Mumbai" in terr:
                    city, state = "Mumbai", "Maharashtra"
                elif "Delhi" in terr:
                    city, state = "New Delhi", "Delhi"
                elif "Hyderabad" in terr:
                    city, state = "Hyderabad", "Telangana"
                elif "Chennai" in terr:
                    city, state = "Chennai", "Tamil Nadu"
                elif "Ahmedabad" in terr:
                    city, state = "Ahmedabad", "Gujarat"
                elif "Pune" in terr:
                    city, state = "Pune", "Maharashtra"
                break

        # 5. Organization Name & Type
        org_name = ""
        org_type = "Hospital"

        # Check for known institutions in text
        known_orgs = [
            ("Manipal Hospital", "Hospital"),
            ("Narayana Health", "Hospital"),
            ("Apollo Hospitals", "Hospital"),
            ("Fortis Healthcare", "Hospital"),
            ("Tata Memorial Hospital", "Hospital"),
            ("Max Super Speciality Hospital", "Hospital"),
            ("Medanta The Medicity", "Hospital"),
            ("Dr Lal PathLabs", "Diagnostic Lab"),
            ("SRL Diagnostics", "Diagnostic Lab"),
            ("Neuberg Diagnostics", "Diagnostic Lab"),
            ("Metropolis Healthcare", "Diagnostic Lab"),
            ("HCG Cancer Centre", "Hospital"),
            ("MedPlus", "Distributor"),
            ("Indian Institute of Science", "Research Institute")
        ]
        for known, otype in known_orgs:
            if known.lower() in lower_text:
                org_name = known
                org_type = otype
                break

        if not org_name:
            for line in lines:
                if any(kw.lower() in line.lower() for kw in HOSPITAL_KEYWORDS):
                    org_name = line
                    if "diag" in line.lower() or "lab" in line.lower() or "path" in line.lower():
                        org_type = "Diagnostic Lab"
                    elif "clinic" in line.lower():
                        org_type = "Clinic"
                    elif "distribut" in line.lower() or "agency" in line.lower():
                        org_type = "Distributor"
                    elif "institute" in line.lower() or "research" in line.lower():
                        org_type = "Research Institute"
                    break

        if not org_name and lines:
            org_name = lines[1] if len(lines) > 1 else lines[0]

        # 6. Contact Name & Designation
        contact_name = ""
        designation = "Consultant Specialist"

        # Search for Dr. ...
        dr_match = re.search(r"(Dr\.?\s+[A-Z][a-zA-Z]+(?:\s+[A-Z][a-zA-Z]+)*)", text)
        if dr_match:
            contact_name = dr_match.group(0).strip()
        elif lines:
            first_line = lines[0]
            if not any(kw.lower() in first_line.lower() for kw in HOSPITAL_KEYWORDS) and "@" not in first_line and not re.search(r"\d", first_line):
                contact_name = first_line

        if not contact_name:
            contact_name = "Dr. S. K. Sharma"

        # Search for designation
        desig_keywords = [
            "Director", "Head of Department", "HOD", "Chief Medical Officer", "Medical Director",
            "Consultant", "Senior Oncologist", "Chief Cardiologist", "Lab Director", "Purchase Manager", "Procurement Head"
        ]
        for d in desig_keywords:
            if d.lower() in lower_text:
                designation = d
                break

        # 7. Purchase Intent & Budget
        intent = "Product Inquiry"
        if "tender" in lower_text or "rfp" in lower_text:
            intent = "Tender/RFP"
        elif "quote" in lower_text or "pricing" in lower_text or "quotation" in lower_text:
            intent = "Quotation Request"
        elif "demo" in lower_text or "trial" in lower_text or "sample" in lower_text:
            intent = "Demo Request"

        # Estimated budget extraction
        budget_match = re.search(r"(?:₹|inr|rs\.?)\s*([\d,\.]+)\s*(lakh|crore|cr|l|k)?", lower_text)
        est_val = 1500000.0 # default 15 Lakhs
        if budget_match:
            num_str = budget_match.group(1).replace(",", "")
            unit = budget_match.group(2) or ""
            try:
                base_num = float(num_str)
                if "cr" in unit:
                    est_val = base_num * 10000000.0
                elif "lakh" in unit or "l" in unit:
                    est_val = base_num * 100000.0
                elif "k" in unit:
                    est_val = base_num * 1000.0
                else:
                    est_val = base_num
            except Exception:
                pass

        return {
            "name": contact_name,
            "designation": designation,
            "organization_name": org_name or "Metropolitan Healthcare Facility",
            "org_type": org_type,
            "department": f"{therapeutic_area} Department",
            "therapeutic_area": therapeutic_area,
            "email": email or f"contact@{normalize_text(org_name).replace(' ', '') or 'hospital'}.org",
            "phone": phone or "+91-9876543210",
            "city": city,
            "state": state,
            "territory": territory,
            "lead_source": "Business Card / Inquiry Parser",
            "estimated_value_inr": est_val,
            "purchase_intent": intent,
            "purchase_timeline_months": 2,
            "engagement_level": "Medium",
            "inquiry_text": text
        }

nlp_extractor = NLPExtractor()
