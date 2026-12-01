import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from typing import Dict, Any, Tuple

# Pre-defined domain categorical encoders for life sciences
ORG_TYPE_WEIGHTS = {
    "Hospital": 1.25,
    "Clinic": 0.85,
    "Diagnostic Lab": 1.15,
    "Pharmacy": 0.70,
    "Distributor": 1.10,
    "Research Institute": 1.20,
    "Healthcare Organization": 1.05
}

INTENT_WEIGHTS = {
    "Tender/RFP": 1.40,
    "Quotation Request": 1.30,
    "Demo Request": 1.20,
    "Product Inquiry": 0.85,
    "General Information": 0.60
}

ENGAGEMENT_WEIGHTS = {
    "High": 1.30,
    "Medium": 1.00,
    "Low": 0.70
}

THERAPEUTIC_BASE_SCORES = {
    "Oncology": 88,
    "Cardiology": 84,
    "Diagnostics": 80,
    "Vaccines": 78,
    "Nephrology": 75,
    "Neurology": 76,
    "General": 65
}

TERRITORY_TIERS = {
    "Bengaluru Urban": 1.15,
    "Mumbai Metro": 1.20,
    "Delhi NCR": 1.18,
    "Hyderabad": 1.12,
    "Chennai": 1.10,
    "Ahmedabad": 1.05,
    "Pune": 1.08,
    "Kolkata": 1.02
}

class LeadScoringEngine:
    """
    Life Sciences AI Lead Scoring & Conversion Probability Engine.
    Combines rule-based domain priors with a calibrated ML pipeline.
    """
    def __init__(self):
        self.rf_model = None
        self.lr_calibrator = None
        self._train_baseline_pipeline()

    def _train_baseline_pipeline(self):
        """Fit a reproducible domain model with synthetic life-sciences training vectors."""
        np.random.seed(42)
        n_samples = 400

        # Features: [org_weight, intent_weight, engagement_weight, value_log, territory_weight, consent_flag]
        X = []
        y = []
        for _ in range(n_samples):
            org = np.random.choice([0.7, 0.85, 1.05, 1.10, 1.15, 1.25])
            intent = np.random.choice([0.6, 0.85, 1.2, 1.3, 1.4])
            eng = np.random.choice([0.7, 1.0, 1.3])
            val_inr = np.random.uniform(200000, 15000000)
            val_log = np.log10(val_inr)
            terr = np.random.choice([1.0, 1.05, 1.10, 1.15, 1.20])
            consent = np.random.choice([1, 1, 1, 0])

            composite = (org * 0.25) + (intent * 0.30) + (eng * 0.20) + ((val_log / 7.2) * 0.15) + (terr * 0.10)
            p_convert = 1 / (1 + np.exp(-4 * (composite - 1.1)))
            label = 1 if (np.random.rand() < p_convert and consent == 1) else 0

            X.append([org, intent, eng, val_log, terr, consent])
            y.append(label)

        X = np.array(X)
        y = np.array(y)

        self.rf_model = RandomForestClassifier(n_estimators=50, max_depth=5, random_state=42)
        self.rf_model.fit(X, y)

    def extract_features(self, lead_data: Dict[str, Any]) -> Tuple[np.ndarray, Dict[str, float]]:
        org_type = lead_data.get("org_type", "Hospital")
        intent = lead_data.get("purchase_intent", "Product Inquiry")
        eng = lead_data.get("engagement_level", "Medium")
        val_inr = float(lead_data.get("estimated_value_inr") or 1500000)
        terr = lead_data.get("territory", "Bengaluru Urban")
        consent = 1 if lead_data.get("consent_opt_in", True) else 0

        org_w = ORG_TYPE_WEIGHTS.get(org_type, 1.0)
        intent_w = INTENT_WEIGHTS.get(intent, 0.85)
        eng_w = ENGAGEMENT_WEIGHTS.get(eng, 1.0)
        terr_w = TERRITORY_TIERS.get(terr, 1.0)
        val_log = float(np.log10(max(val_inr, 50000)))

        feature_vector = np.array([[org_w, intent_w, eng_w, val_log, terr_w, consent]])
        feature_dict = {
            "org_weight": org_w,
            "intent_weight": intent_w,
            "engagement_weight": eng_w,
            "value_inr": val_inr,
            "territory_weight": terr_w,
            "consent_opt_in": consent
        }
        return feature_vector, feature_dict

    def score_lead(self, lead_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Calculates qualification score (0-100), conversion probability (0-100%), and tier (Hot/Warm/Cold).
        """
        features, feature_dict = self.extract_features(lead_data)
        
        # ML conversion probability
        rf_prob = float(self.rf_model.predict_proba(features)[0][1]) * 100.0

        # Life Sciences Domain Qualification Formula
        # Components:
        # 1. Organization & Therapeutic Fit (0-30 pts)
        base_therapeutic = THERAPEUTIC_BASE_SCORES.get(lead_data.get("therapeutic_area", "General"), 70)
        org_component = (base_therapeutic * 0.20) * feature_dict["org_weight"]
        org_component = min(30.0, org_component)

        # 2. Purchase Intent & Timeline (0-30 pts)
        intent_component = 20.0 * feature_dict["intent_weight"]
        timeline_months = lead_data.get("purchase_timeline_months", 3)
        if timeline_months <= 1:
            intent_component += 5.0
        elif timeline_months <= 3:
            intent_component += 2.0
        intent_component = min(30.0, intent_component)

        # 3. Deal Value Potential (0-20 pts)
        val = feature_dict["value_inr"]
        if val >= 5000000: # >= 50 Lakhs
            val_component = 20.0
        elif val >= 2500000: # >= 25 Lakhs
            val_component = 16.0
        elif val >= 1000000: # >= 10 Lakhs
            val_component = 12.0
        elif val >= 500000: # >= 5 Lakhs
            val_component = 8.0
        else:
            val_component = 5.0

        # 4. Engagement & Coverage (0-20 pts)
        eng_component = 12.0 * feature_dict["engagement_weight"]
        if feature_dict["territory_weight"] > 1.1:
            eng_component += 4.0
        if feature_dict["consent_opt_in"] == 1:
            eng_component += 4.0
        eng_component = min(20.0, eng_component)

        # Combined Calibrated Score
        raw_score = org_component + intent_component + val_component + eng_component
        qualification_score = round(max(5.0, min(98.0, raw_score)), 1)
        ml_conversion_score = round(max(5.0, min(95.0, (rf_prob * 0.6) + (qualification_score * 0.4))), 1)

        # Tier classification
        if qualification_score >= 75.0:
            tier = "Hot"
        elif qualification_score >= 45.0:
            tier = "Warm"
        else:
            tier = "Cold"

        return {
            "qualification_score": qualification_score,
            "ml_conversion_score": ml_conversion_score,
            "qualification_tier": tier,
            "components": {
                "organization_fit": round(org_component, 1),
                "purchase_intent": round(intent_component, 1),
                "deal_value_potential": round(val_component, 1),
                "engagement_coverage": round(eng_component, 1)
            }
        }

ml_engine = LeadScoringEngine()
