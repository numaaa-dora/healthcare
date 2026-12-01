from typing import Dict, Any, List

def generate_score_breakdown(lead_data: Dict[str, Any], score_result: Dict[str, Any]) -> Dict[str, Any]:
    """
    Generates explainable AI (XAI) feature importance and rationales.
    """
    org_type = lead_data.get("org_type", "Hospital")
    org_name = lead_data.get("organization_name", "Organization")
    therapeutic = lead_data.get("therapeutic_area", "General")
    intent = lead_data.get("purchase_intent", "Product Inquiry")
    val_inr = float(lead_data.get("estimated_value_inr") or 0)
    territory = lead_data.get("territory", "General")
    eng_level = lead_data.get("engagement_level", "Medium")
    consent = lead_data.get("consent_opt_in", True)
    
    score = score_result.get("qualification_score", 50.0)
    tier = score_result.get("qualification_tier", "Warm")
    components = score_result.get("components", {})

    positive_factors: List[str] = []
    caution_factors: List[str] = []

    # 1. Organization & Therapeutic Fit
    if org_type in ["Hospital", "Research Institute", "Diagnostic Lab"]:
        positive_factors.append(
            f"High-value institutional profile: {org_name} ({org_type}) aligns with enterprise procurement capacity."
        )
    if therapeutic in ["Oncology", "Cardiology", "Diagnostics"]:
        positive_factors.append(
            f"High-growth therapeutic domain ({therapeutic}) with strong product-portfolio margins."
        )
    elif org_type in ["Pharmacy", "Clinic"]:
        caution_factors.append(
            f"Smaller unit size ({org_type}); requires targeted bulk-order or distributor bundling."
        )

    # 2. Intent & Timeline
    if intent in ["Tender/RFP", "Quotation Request", "Demo Request"]:
        positive_factors.append(
            f"Direct buying signal: Customer submitted a formal {intent} indicating near-term budget allocation."
        )
    else:
        caution_factors.append(
            f"Passive intent stage ({intent}); requires educational detailing before commercial quoting."
        )

    # 3. Deal Value
    val_lakhs = val_inr / 100000.0
    if val_inr >= 2500000:
        positive_factors.append(
            f"High deal value: ₹{val_lakhs:.1f} Lakhs estimated opportunity size."
        )
    elif val_inr < 500000:
        caution_factors.append(
            f"Modest initial deal size (₹{val_lakhs:.1f} Lakhs); consider bundling consumables."
        )

    # 4. Territory & Engagement
    if territory in ["Bengaluru Urban", "Mumbai Metro", "Delhi NCR", "Hyderabad"]:
        positive_factors.append(
            f"Tier-1 commercial territory ({territory}) with dedicated field rep presence."
        )
    if eng_level == "High":
        positive_factors.append(
            "High digital & scientific engagement (multiple touchpoints recorded)."
        )
    elif eng_level == "Low":
        caution_factors.append(
            "Low recorded engagement; needs responsive initial contact to avoid dropping."
        )

    if not consent:
        caution_factors.append(
            "UCPMP Notice: Promotional opt-in not granted. Permitted for scientific inquiries only."
        )

    # Summary rationale
    if tier == "Hot":
        executive_summary = (
            f"Classified as HOT lead (Score {score}/100). High institutional readiness from {org_name} "
            f"in {therapeutic} with explicit {intent}. Immediate rep outreach recommended within 24 hours."
        )
    elif tier == "Warm":
        executive_summary = (
            f"Classified as WARM lead (Score {score}/100). Validated interest from {org_name} ({territory}). "
            f"Requires clinical detailing and product literature follow-up to build commercial momentum."
        )
    else:
        executive_summary = (
            f"Classified as COLD lead (Score {score}/100). Early-stage inquiry from {org_name}. "
            f"Nurture via automated scientific newsletters or webinar invitations before field rep visit."
        )

    return {
        "score": score,
        "tier": tier,
        "executive_summary": executive_summary,
        "positive_factors": positive_factors,
        "caution_factors": caution_factors,
        "feature_contributions": [
            {"feature": "Organization Fit", "weight": components.get("organization_fit", 20.0), "max": 30},
            {"feature": "Purchase Intent", "weight": components.get("purchase_intent", 20.0), "max": 30},
            {"feature": "Deal Value Potential", "weight": components.get("deal_value_potential", 15.0), "max": 20},
            {"feature": "Engagement & Coverage", "weight": components.get("engagement_coverage", 15.0), "max": 20}
        ]
    }
