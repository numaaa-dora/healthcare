import re
from difflib import SequenceMatcher
from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session
from app.models.lead import Lead

def normalize_phone(phone: Optional[str]) -> str:
    if not phone:
        return ""
    digits = re.sub(r"\D", "", phone)
    # If 12 digits starting with 91, strip 91
    if len(digits) == 12 and digits.startswith("91"):
        return digits[2:]
    # If 11 digits starting with 0, strip 0
    if len(digits) == 11 and digits.startswith("0"):
        return digits[1:]
    return digits[-10:] if len(digits) >= 10 else digits

def normalize_text(text: Optional[str]) -> str:
    if not text:
        return ""
    cleaned = re.sub(r"[^\w\s]", " ", text.lower())
    # remove common stop tokens in hospital names like "hospital", "hospitals", "pvt", "ltd", "institute" for fuzzy comparison
    stop_tokens = {"pvt", "ltd", "limited", "the", "and"}
    tokens = [w for w in cleaned.split() if w not in stop_tokens]
    return " ".join(tokens)

def text_similarity(a: str, b: str) -> float:
    if not a or not b:
        return 0.0
    return SequenceMatcher(None, normalize_text(a), normalize_text(b)).ratio()

class DeduplicationService:
    @staticmethod
    def check_duplicate(db: Session, lead_data: Dict[str, Any], current_lead_id: Optional[int] = None) -> Dict[str, Any]:
        """
        Scans existing leads for duplicate matches across email, phone, organization, and territory.
        """
        in_email = (lead_data.get("email") or "").strip().lower()
        in_phone = normalize_phone(lead_data.get("phone"))
        in_org = lead_data.get("organization_name") or ""
        in_name = lead_data.get("name") or ""
        in_territory = lead_data.get("territory") or ""
        in_therapeutic = lead_data.get("therapeutic_area") or ""

        query = db.query(Lead)
        if current_lead_id:
            query = query.filter(Lead.id != current_lead_id)
        
        existing_leads: List[Lead] = query.all()

        best_match: Optional[Lead] = None
        highest_score = 0.0
        match_reason = ""

        for candidate in existing_leads:
            cand_email = (candidate.email or "").strip().lower()
            cand_phone = normalize_phone(candidate.phone)
            cand_org = candidate.organization_name or ""
            cand_name = candidate.name or ""
            cand_territory = candidate.territory or ""
            cand_therapeutic = candidate.therapeutic_area or ""

            # 1. Exact Email Match
            if in_email and cand_email and in_email == cand_email:
                best_match = candidate
                highest_score = 1.0
                match_reason = f"Exact match on email ({in_email})"
                break

            # 2. Exact Phone Match
            if in_phone and cand_phone and len(in_phone) >= 10 and in_phone == cand_phone:
                best_match = candidate
                highest_score = 0.98
                match_reason = f"Exact match on phone number ({lead_data.get('phone')})"
                break

            # 3. Fuzzy Organization + Contact Name
            org_sim = text_similarity(in_org, cand_org)
            name_sim = text_similarity(in_name, cand_name)
            territory_match = (in_territory.lower() == cand_territory.lower())

            # If same org (>85% similarity) and same contact name (>80%)
            if org_sim >= 0.85 and name_sim >= 0.80:
                score = 0.92
                if score > highest_score:
                    highest_score = score
                    best_match = candidate
                    match_reason = f"High similarity in contact '{cand_name}' at '{cand_org}' ({int(org_sim*100)}%)"

            # If same org (>85% similarity) and same territory and same therapeutic area
            elif org_sim >= 0.85 and territory_match and (in_therapeutic.lower() == cand_therapeutic.lower()):
                score = 0.82
                if score > highest_score:
                    highest_score = score
                    best_match = candidate
                    match_reason = f"Same facility '{cand_org}' in {cand_territory} inquiring for {cand_therapeutic}"

            # General fuzzy match on organization name > 90%
            elif org_sim >= 0.92 and territory_match:
                score = 0.75
                if score > highest_score:
                    highest_score = score
                    best_match = candidate
                    match_reason = f"Organization match ({int(org_sim*100)}%) in same territory ({cand_territory})"

        is_duplicate = highest_score >= 0.70
        rep_name = best_match.assigned_rep.name if (best_match and best_match.assigned_rep) else "Unassigned"

        return {
            "is_duplicate": is_duplicate,
            "confidence": round(highest_score, 2),
            "duplicate_of_id": best_match.id if (is_duplicate and best_match) else None,
            "duplicate_of_code": best_match.lead_code if (is_duplicate and best_match) else None,
            "duplicate_of_name": best_match.name if (is_duplicate and best_match) else None,
            "duplicate_of_org": best_match.organization_name if (is_duplicate and best_match) else None,
            "assigned_rep_name": rep_name if is_duplicate else None,
            "reason": match_reason if is_duplicate else "No duplicate records detected"
        }

deduplication_service = DeduplicationService()
