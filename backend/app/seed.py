from datetime import datetime, timedelta
import random
from app.database import SessionLocal, Base, engine
from app.models.lead import Lead, LeadStatusEnum, QualificationTierEnum, OrgTypeEnum
from app.models.sales_rep import SalesRepresentative
from app.models.opportunity import Opportunity, OpportunityStageEnum
from app.models.audit_log import AuditLog
from app.models.notification import Notification
from app.models.interaction import Interaction
from app.services.ml_engine import ml_engine
from app.services.explainability import generate_score_breakdown
from app.services.copilot_service import copilot_service

def seed_database():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # Check if already seeded
    if db.query(SalesRepresentative).count() > 0:
        print("Database already contains data, skipping seed.")
        db.close()
        return

    print("Seeding Indian Life Sciences & Healthcare Dataset...")

    # 1. Sales Representatives
    reps_data = [
        {
            "rep_code": "REP-BLR-01",
            "name": "Rajesh Varma",
            "email": "rajesh.varma@pharmalead.in",
            "phone": "+91-98450-12841",
            "territory": "Bengaluru Urban",
            "secondary_territories": ["Mysuru", "Mangaluru"],
            "primary_specialty": "Oncology",
            "secondary_specialties": ["Diagnostics", "Biologics"],
            "customer_segments": ["Hospitals", "Research Institutes"],
            "max_lead_capacity": 15,
            "current_active_leads": 6,
            "availability_status": "Available",
            "win_rate_pct": 68.5,
            "quota_attainment_pct": 105.0,
            "avg_response_hours": 3.2
        },
        {
            "rep_code": "REP-BOM-02",
            "name": "Dr. Priya Nair",
            "email": "priya.nair@pharmalead.in",
            "phone": "+91-98201-94723",
            "territory": "Mumbai Metro",
            "secondary_territories": ["Pune", "Nashik"],
            "primary_specialty": "Oncology",
            "secondary_specialties": ["Cardiology"],
            "customer_segments": ["Hospitals", "Specialty Clinics"],
            "max_lead_capacity": 15,
            "current_active_leads": 8,
            "availability_status": "Available",
            "win_rate_pct": 72.0,
            "quota_attainment_pct": 114.0,
            "avg_response_hours": 2.8
        },
        {
            "rep_code": "REP-DEL-03",
            "name": "Amitabh Khurana",
            "email": "amitabh.khurana@pharmalead.in",
            "phone": "+91-98110-58291",
            "territory": "Delhi NCR",
            "secondary_territories": ["Jaipur", "Chandigarh"],
            "primary_specialty": "Cardiology",
            "secondary_specialties": ["Diagnostics"],
            "customer_segments": ["Hospitals", "Diagnostic Labs"],
            "max_lead_capacity": 15,
            "current_active_leads": 7,
            "availability_status": "Available",
            "win_rate_pct": 64.0,
            "quota_attainment_pct": 98.0,
            "avg_response_hours": 4.1
        },
        {
            "rep_code": "REP-HYD-04",
            "name": "Kavitha Reddy",
            "email": "kavitha.reddy@pharmalead.in",
            "phone": "+91-98490-67182",
            "territory": "Hyderabad",
            "secondary_territories": ["Vijayawada", "Visakhapatnam"],
            "primary_specialty": "Vaccines",
            "secondary_specialties": ["Biologics", "Distributors"],
            "customer_segments": ["Distributors", "Research Institutes"],
            "max_lead_capacity": 12,
            "current_active_leads": 5,
            "availability_status": "Available",
            "win_rate_pct": 61.5,
            "quota_attainment_pct": 94.0,
            "avg_response_hours": 3.6
        },
        {
            "rep_code": "REP-MAA-05",
            "name": "S. Sundararaman",
            "email": "s.sundararaman@pharmalead.in",
            "phone": "+91-98401-44910",
            "territory": "Chennai",
            "secondary_territories": ["Coimbatore", "Madurai"],
            "primary_specialty": "Cardiology",
            "secondary_specialties": ["Oncology"],
            "customer_segments": ["Hospitals", "Clinics"],
            "max_lead_capacity": 15,
            "current_active_leads": 9,
            "availability_status": "Available",
            "win_rate_pct": 59.0,
            "quota_attainment_pct": 91.0,
            "avg_response_hours": 4.5
        },
        {
            "rep_code": "REP-AMD-06",
            "name": "Bhavin Patel",
            "email": "bhavin.patel@pharmalead.in",
            "phone": "+91-98250-71344",
            "territory": "Ahmedabad",
            "secondary_territories": ["Surat", "Vadodara", "Rajkot"],
            "primary_specialty": "Diagnostics",
            "secondary_specialties": ["Distributors", "Pharma"],
            "customer_segments": ["Diagnostic Labs", "Distributors"],
            "max_lead_capacity": 15,
            "current_active_leads": 4,
            "availability_status": "Available",
            "win_rate_pct": 66.0,
            "quota_attainment_pct": 102.0,
            "avg_response_hours": 3.0
        },
        {
            "rep_code": "REP-BLR-07",
            "name": "Dr. Ananya Sen",
            "email": "ananya.sen@pharmalead.in",
            "phone": "+91-98452-99014",
            "territory": "Bengaluru Urban",
            "secondary_territories": ["Hubballi", "Belagavi"],
            "primary_specialty": "Diagnostics",
            "secondary_specialties": ["Vaccines", "Research"],
            "customer_segments": ["Diagnostic Labs", "Research Institutes"],
            "max_lead_capacity": 12,
            "current_active_leads": 5,
            "availability_status": "Available",
            "win_rate_pct": 63.5,
            "quota_attainment_pct": 96.0,
            "avg_response_hours": 3.4
        },
        {
            "rep_code": "REP-DEL-08",
            "name": "Vikram Sethi",
            "email": "vikram.sethi@pharmalead.in",
            "phone": "+91-98102-33419",
            "territory": "Delhi NCR",
            "secondary_territories": ["Lucknow", "Kanpur"],
            "primary_specialty": "Nephrology",
            "secondary_specialties": ["Cardiology"],
            "customer_segments": ["Hospitals", "Government Tenders"],
            "max_lead_capacity": 12,
            "current_active_leads": 11,
            "availability_status": "Busy",
            "win_rate_pct": 57.0,
            "quota_attainment_pct": 89.0,
            "avg_response_hours": 5.8
        }
    ]

    rep_objs = []
    for r in reps_data:
        obj = SalesRepresentative(**r)
        db.add(obj)
        rep_objs.append(obj)
    db.commit()

    # Map reps by code
    rep_map = {r.rep_code: r for r in rep_objs}

    # 2. Leads Data
    leads_raw = [
        {
            "lead_code": "PL-2026-1011",
            "name": "Dr. Arvind Swaminathan",
            "designation": "Director of Medical Oncology",
            "organization_name": "Manipal Hospital Old Airport Road",
            "org_type": "Hospital",
            "department": "Department of Medical Oncology",
            "therapeutic_area": "Oncology",
            "email": "a.swaminathan@manipalhospitals.com",
            "phone": "+91-98801-44120",
            "city": "Bengaluru",
            "state": "Karnataka",
            "territory": "Bengaluru Urban",
            "lead_source": "Inbound Inquiry",
            "source_campaign": "National Oncology Summit 2026",
            "inquiry_text": "Requesting comprehensive clinical trial dossier and institutional pricing for next-generation monoclonal antibody infusion regimens and companion diagnostic panels for our 350-bed oncology wing.",
            "estimated_value_inr": 4800000.0,
            "purchase_intent": "Demo Request",
            "purchase_timeline_months": 2,
            "engagement_level": "High",
            "consent_opt_in": True,
            "promotional_allowed": True,
            "rep_code": "REP-BLR-01"
        },
        {
            "lead_code": "PL-2026-1012",
            "name": "Dr. Devi Shetty's Clinical Office",
            "designation": "Chief of Cardiac Surgery & Procurement",
            "organization_name": "Narayana Institute of Cardiac Sciences",
            "org_type": "Hospital",
            "department": "Cardiothoracic Surgery",
            "therapeutic_area": "Cardiology",
            "email": "cardiac.procurement@narayanahealth.org",
            "phone": "+91-98451-99881",
            "city": "Bengaluru",
            "state": "Karnataka",
            "territory": "Bengaluru Urban",
            "lead_source": "Conference/Event",
            "source_campaign": "CardioVascular World Congress",
            "inquiry_text": "Evaluating high-volume supply contracts for cardiovascular drug-eluting stents, anti-platelet therapies, and post-angioplasty care protocols across Bangalore and Mysore units.",
            "estimated_value_inr": 8500000.0,
            "purchase_intent": "Tender/RFP",
            "purchase_timeline_months": 1,
            "engagement_level": "High",
            "consent_opt_in": True,
            "promotional_allowed": True,
            "rep_code": "REP-BLR-01"
        },
        {
            "lead_code": "PL-2026-1013",
            "name": "Dr. Shripad Banavali",
            "designation": "Director of Academics & Senior Medical Oncologist",
            "organization_name": "Tata Memorial Hospital Parel",
            "org_type": "Hospital",
            "department": "Pediatric & Adult Oncology",
            "therapeutic_area": "Oncology",
            "email": "banavalis@tmc.gov.in",
            "phone": "+91-98200-88192",
            "city": "Mumbai",
            "state": "Maharashtra",
            "territory": "Mumbai Metro",
            "lead_source": "Inbound Inquiry",
            "source_campaign": "Institutional Formulary Submission",
            "inquiry_text": "Inviting rate tender submissions for targeted biosimilars, immunotherapy vials, and central pharmacy cold-chain supplies for FY 2026-27.",
            "estimated_value_inr": 12500000.0,
            "purchase_intent": "Tender/RFP",
            "purchase_timeline_months": 1,
            "engagement_level": "High",
            "consent_opt_in": True,
            "promotional_allowed": False, # Strict government hospital promotional restriction
            "rep_code": "REP-BOM-02"
        },
        {
            "lead_code": "PL-2026-1014",
            "name": "Dr. Vandana Lal",
            "designation": "Executive Director & Quality Lead",
            "organization_name": "Dr Lal PathLabs National Reference Lab",
            "org_type": "Diagnostic Lab",
            "department": "Molecular Diagnostics & Histopathology",
            "therapeutic_area": "Diagnostics",
            "email": "vandana.lal@lalpathlabs.com",
            "phone": "+91-98100-33291",
            "city": "New Delhi",
            "state": "Delhi",
            "territory": "Delhi NCR",
            "lead_source": "Field Team",
            "source_campaign": "IVD Lab Roadshow",
            "inquiry_text": "Seeking automated high-throughput chemiluminescence immunoassay reagent supplies and real-time RT-PCR assays across 250 satellite testing centers.",
            "estimated_value_inr": 7200000.0,
            "purchase_intent": "Quotation Request",
            "purchase_timeline_months": 2,
            "engagement_level": "High",
            "consent_opt_in": True,
            "promotional_allowed": True,
            "rep_code": "REP-DEL-03"
        },
        {
            "lead_code": "PL-2026-1015",
            "name": "Dr. Prathap C. Reddy's Formulary Committee",
            "designation": "Director of Medical Sourcing",
            "organization_name": "Apollo Hospitals Greams Road",
            "org_type": "Hospital",
            "department": "Interventional Cardiology",
            "therapeutic_area": "Cardiology",
            "email": "procurement.chennai@apollohospitals.com",
            "phone": "+91-98400-11223",
            "city": "Chennai",
            "state": "Tamil Nadu",
            "territory": "Chennai",
            "lead_source": "Web Form",
            "source_campaign": "Institutional Portal Inquiry",
            "inquiry_text": "Inquiry regarding bulk contract for specialized cardioprotective intravenous formulations and catheter lab consumables for Chennai regional network.",
            "estimated_value_inr": 4200000.0,
            "purchase_intent": "Quotation Request",
            "purchase_timeline_months": 3,
            "engagement_level": "Medium",
            "consent_opt_in": True,
            "promotional_allowed": True,
            "rep_code": "REP-MAA-05"
        },
        {
            "lead_code": "PL-2026-1016",
            "name": "Dr. Vinod Raina",
            "designation": "Executive Director of Medical Oncology",
            "organization_name": "Fortis Memorial Research Institute",
            "org_type": "Hospital",
            "department": "Oncology Centre of Excellence",
            "therapeutic_area": "Oncology",
            "email": "vinod.raina@fortishealthcare.com",
            "phone": "+91-98111-90234",
            "city": "Gurugram",
            "state": "Haryana",
            "territory": "Delhi NCR",
            "lead_source": "Conference/Event",
            "source_campaign": "Asia-Pacific Cancer Congress",
            "inquiry_text": "Exploring formulary adoption for adjuvant therapy molecules in solid tumors and supportive anti-emetic medications.",
            "estimated_value_inr": 5600000.0,
            "purchase_intent": "Demo Request",
            "purchase_timeline_months": 2,
            "engagement_level": "High",
            "consent_opt_in": True,
            "promotional_allowed": True,
            "rep_code": "REP-DEL-03"
        },
        {
            "lead_code": "PL-2026-1017",
            "name": "Dr. Priya Kulkarni",
            "designation": "Chief Laboratory Officer",
            "organization_name": "Neuberg Anand Reference Laboratory",
            "org_type": "Diagnostic Lab",
            "department": "Clinical Pathology",
            "therapeutic_area": "Diagnostics",
            "email": "priya.kulkarni@neubergdiagnostics.com",
            "phone": "+91-98450-77622",
            "city": "Bengaluru",
            "state": "Karnataka",
            "territory": "Bengaluru Urban",
            "lead_source": "Web Form",
            "source_campaign": "Direct Website Form",
            "inquiry_text": "Requesting sample reagent evaluation kit for automated biochemistry analyzer and microfluidic blood analysis.",
            "estimated_value_inr": 2800000.0,
            "purchase_intent": "Demo Request",
            "purchase_timeline_months": 3,
            "engagement_level": "Medium",
            "consent_opt_in": True,
            "promotional_allowed": True,
            "rep_code": "REP-BLR-07"
        },
        {
            "lead_code": "PL-2026-1018",
            "name": "K. Radhakrishnan",
            "designation": "Head of Institutional Distribution",
            "organization_name": "MedPlus Health Services Distribution",
            "org_type": "Distributor",
            "department": "Commercial Distribution Network",
            "therapeutic_area": "Vaccines",
            "email": "k.radhakrishnan@medplusindia.com",
            "phone": "+91-98491-00293",
            "city": "Hyderabad",
            "state": "Telangana",
            "territory": "Hyderabad",
            "lead_source": "Distributor",
            "source_campaign": "Channel Partner Program",
            "inquiry_text": "Evaluating exclusive territory distributorship for pediatric vaccines and adult influenza boosters across 1,800 retail pharmacy outlets.",
            "estimated_value_inr": 9500000.0,
            "purchase_intent": "Quotation Request",
            "purchase_timeline_months": 1,
            "engagement_level": "High",
            "consent_opt_in": True,
            "promotional_allowed": True,
            "rep_code": "REP-HYD-04"
        },
        {
            "lead_code": "PL-2026-1019",
            "name": "Dr. B. S. Ajaikumar's Clinical Team",
            "designation": "Chief of Radiation & Surgical Oncology",
            "organization_name": "HCG Cancer Centre Kalinga Rao Road",
            "org_type": "Hospital",
            "department": "Surgical Oncology",
            "therapeutic_area": "Oncology",
            "email": "oncology.sourcing@hcgoncology.com",
            "phone": "+91-98450-33419",
            "city": "Bengaluru",
            "state": "Karnataka",
            "territory": "Bengaluru Urban",
            "lead_source": "Field Team",
            "source_campaign": "Field Rep Detailing",
            "inquiry_text": "Requirement for personalized genomic oncology diagnostic kits and targeted kinase inhibitor therapies for recurring clinical trial cases.",
            "estimated_value_inr": 4400000.0,
            "purchase_intent": "Demo Request",
            "purchase_timeline_months": 2,
            "engagement_level": "High",
            "consent_opt_in": True,
            "promotional_allowed": True,
            "rep_code": "REP-BLR-01"
        },
        {
            "lead_code": "PL-2026-1020",
            "name": "Dr. Priya Abraham",
            "designation": "Principal Investigator & Scientific Lead",
            "organization_name": "National Institute of Virology Regional Facility",
            "org_type": "Research Institute",
            "department": "Viral Immunology & Vaccine Trials",
            "therapeutic_area": "Vaccines",
            "email": "pabraham@niv.res.in",
            "phone": "+91-98220-41098",
            "city": "Pune",
            "state": "Maharashtra",
            "territory": "Mumbai Metro",
            "lead_source": "Inbound Inquiry",
            "source_campaign": "Academic Collaboration",
            "inquiry_text": "Procurement of GMP-grade adjuvants, viral vector stabilizers, and ultra-low temperature cold-chain transport monitoring sensors for phase II candidate evaluation.",
            "estimated_value_inr": 15000000.0,
            "purchase_intent": "Tender/RFP",
            "purchase_timeline_months": 1,
            "engagement_level": "High",
            "consent_opt_in": True,
            "promotional_allowed": False, # Strict scientific research institute
            "rep_code": "REP-BOM-02"
        },
        {
            "lead_code": "PL-2026-1021",
            "name": "Dr. Naresh Trehan's Procurement Desk",
            "designation": "VP of Medical Infrastructure",
            "organization_name": "Medanta The Medicity",
            "org_type": "Hospital",
            "department": "Cardiology & Vascular Surgery",
            "therapeutic_area": "Cardiology",
            "email": "cardio.purchase@medanta.org",
            "phone": "+91-98101-77884",
            "city": "Gurugram",
            "state": "Haryana",
            "territory": "Delhi NCR",
            "lead_source": "Web Form",
            "source_campaign": "Website Form",
            "inquiry_text": "Requesting quotation for cardiovascular emergency injectable therapies and perfusion consumables for our 1250-bed flagship facility.",
            "estimated_value_inr": 6200000.0,
            "purchase_intent": "Quotation Request",
            "purchase_timeline_months": 2,
            "engagement_level": "Medium",
            "consent_opt_in": True,
            "promotional_allowed": True,
            "rep_code": "REP-DEL-03"
        },
        {
            "lead_code": "PL-2026-1022",
            "name": "Dr. Dheeraj Shah",
            "designation": "Head of Nephrology & Dialysis",
            "organization_name": "Max Super Speciality Hospital Saket",
            "org_type": "Hospital",
            "department": "Renal Sciences & Dialysis",
            "therapeutic_area": "Nephrology",
            "email": "nephro.saket@maxhealthcare.com",
            "phone": "+91-98103-66219",
            "city": "New Delhi",
            "state": "Delhi",
            "territory": "Delhi NCR",
            "lead_source": "Field Team",
            "source_campaign": "Nephrology Symposium",
            "inquiry_text": "Inquiry on biocompatible dialyzer cartridges, specialized bicarbonate concentrates, and erythropoiesis-stimulating agents.",
            "estimated_value_inr": 3800000.0,
            "purchase_intent": "Product Inquiry",
            "purchase_timeline_months": 3,
            "engagement_level": "Medium",
            "consent_opt_in": True,
            "promotional_allowed": True,
            "rep_code": "REP-DEL-08"
        },
        {
            "lead_code": "PL-2026-1023",
            "name": "Dr. Nilesh Shah",
            "designation": "Group President & Chief Science Officer",
            "organization_name": "Metropolis Healthcare Global Reference Lab",
            "org_type": "Diagnostic Lab",
            "department": "Specialized Pathology & Immunology",
            "therapeutic_area": "Diagnostics",
            "email": "nilesh.shah@metropolisindia.com",
            "phone": "+91-98203-11984",
            "city": "Mumbai",
            "state": "Maharashtra",
            "territory": "Mumbai Metro",
            "lead_source": "Distributor",
            "source_campaign": "Lab Channel Network",
            "inquiry_text": "Consolidation of automated immuno-chemistry reagent contracts across West India testing network with annual SLA commitments.",
            "estimated_value_inr": 8200000.0,
            "purchase_intent": "Tender/RFP",
            "purchase_timeline_months": 1,
            "engagement_level": "High",
            "consent_opt_in": True,
            "promotional_allowed": True,
            "rep_code": "REP-BOM-02"
        },
        {
            "lead_code": "PL-2026-1024",
            "name": "Dr. T. S. Kler",
            "designation": "Chairman of Heart & Vascular Institute",
            "organization_name": "Fortis Hospital Shalimar Bagh",
            "org_type": "Hospital",
            "department": "Cardiac Electrophysiology",
            "therapeutic_area": "Cardiology",
            "email": "ts.kler@fortishealthcare.com",
            "phone": "+91-98100-99411",
            "city": "New Delhi",
            "state": "Delhi",
            "territory": "Delhi NCR",
            "lead_source": "Inbound Inquiry",
            "source_campaign": "Scientific Exchange",
            "inquiry_text": "Seeking scientific literature and prospective patient registry data regarding novel anti-arrhythmic agents.",
            "estimated_value_inr": 2100000.0,
            "purchase_intent": "Product Inquiry",
            "purchase_timeline_months": 4,
            "engagement_level": "Low",
            "consent_opt_in": True,
            "promotional_allowed": True,
            "rep_code": None # Pending assignment
        },
        {
            "lead_code": "PL-2026-1025",
            "name": "Dr. Rajesh Kazi",
            "designation": "Chief Pathologist",
            "organization_name": "Kazi Diagnostic Laboratory",
            "org_type": "Clinic",
            "department": "Clinical Biochemistry",
            "therapeutic_area": "Diagnostics",
            "email": "dr.kazi@kazilabs.in",
            "phone": "+91-98251-22990",
            "city": "Ahmedabad",
            "state": "Gujarat",
            "territory": "Ahmedabad",
            "lead_source": "Web Form",
            "source_campaign": "Google Search Ad",
            "inquiry_text": "Looking for entry-level semi-automated blood analyzer and reagent supplies on monthly payment terms.",
            "estimated_value_inr": 650000.0,
            "purchase_intent": "Product Inquiry",
            "purchase_timeline_months": 5,
            "engagement_level": "Low",
            "consent_opt_in": True,
            "promotional_allowed": True,
            "rep_code": "REP-AMD-06"
        },
        # Deduplication scenarios:
        {
            "lead_code": "PL-2026-1026",
            "name": "Dr. Arvind Swaminathan (Duplicate Test)",
            "designation": "Senior Oncologist",
            "organization_name": "Manipal Hospitals Bengaluru",
            "org_type": "Hospital",
            "department": "Oncology",
            "therapeutic_area": "Oncology",
            "email": "a.swaminathan@manipalhospitals.com", # Same email as PL-2026-1011
            "phone": "+91-98801-44120",
            "city": "Bengaluru",
            "state": "Karnataka",
            "territory": "Bengaluru Urban",
            "lead_source": "Web Form",
            "source_campaign": "Landing Page B",
            "inquiry_text": "Follow up on previous query for monoclonal antibody price catalog.",
            "estimated_value_inr": 4800000.0,
            "purchase_intent": "Quotation Request",
            "purchase_timeline_months": 2,
            "engagement_level": "High",
            "consent_opt_in": True,
            "promotional_allowed": True,
            "rep_code": None,
            "force_duplicate_of": "PL-2026-1011",
            "dup_reason": "Exact match on email (a.swaminathan@manipalhospitals.com) and phone (+91-98801-44120)"
        }
    ]

    saved_leads = {}
    for item in leads_raw:
        force_dup = item.pop("force_duplicate_of", None)
        dup_reason = item.pop("dup_reason", None)
        rep_code = item.pop("rep_code", None)
        rep_obj = rep_map.get(rep_code) if rep_code else None

        score_res = ml_engine.score_lead(item)
        breakdown = generate_score_breakdown(item, score_res)

        is_dup = bool(force_dup)
        dup_of_id = saved_leads[force_dup].id if force_dup and force_dup in saved_leads else None

        lead = Lead(
            lead_code=item["lead_code"],
            name=item["name"],
            designation=item["designation"],
            organization_name=item["organization_name"],
            org_type=item["org_type"],
            department=item["department"],
            therapeutic_area=item["therapeutic_area"],
            email=item["email"],
            phone=item["phone"],
            city=item["city"],
            state=item["state"],
            territory=item["territory"],
            lead_source=item["lead_source"],
            source_campaign=item["source_campaign"],
            inquiry_text=item["inquiry_text"],
            estimated_value_inr=item["estimated_value_inr"],
            purchase_intent=item["purchase_intent"],
            purchase_timeline_months=item["purchase_timeline_months"],
            engagement_level=item["engagement_level"],
            consent_opt_in=item["consent_opt_in"],
            promotional_allowed=item["promotional_allowed"],
            qualification_score=score_res["qualification_score"],
            ml_conversion_score=score_res["ml_conversion_score"],
            qualification_tier=score_res["qualification_tier"],
            score_breakdown=breakdown,
            status="Potential Duplicate" if is_dup else ("Assigned" if rep_obj else "Qualified"),
            assigned_rep_id=rep_obj.id if rep_obj else None,
            assigned_at=datetime.utcnow() - timedelta(days=random.randint(1, 10)) if rep_obj else None,
            is_duplicate=is_dup,
            duplicate_of_id=dup_of_id,
            duplicate_confidence=0.98 if is_dup else 0.0,
            duplicate_reason=dup_reason if is_dup else None,
            created_at=datetime.utcnow() - timedelta(days=random.randint(2, 20))
        )
        db.add(lead)
        db.commit()
        db.refresh(lead)
        saved_leads[lead.lead_code] = lead

    # 3. Create realistic Opportunities across stages (including STALLED opportunities)
    opportunities_data = [
        {
            "opp_code": "OPP-2026-041",
            "lead_code": "PL-2026-1011", # Manipal Hospital
            "title": "Oncology Biologics & Infusion Supply — Manipal Hospital Bengaluru",
            "therapeutic_area": "Oncology",
            "product_lines": ["Targeted Oncology Biologics", "Companion Diagnostic IVD Kits"],
            "deal_value_inr": 4800000.0,
            "stage": OpportunityStageEnum.PRODUCT_EVALUATION.value,
            "conversion_prob": 72.0,
            "days_in_stage": 6,
            "is_stalled": False,
            "risk_level": "Low",
            "risk_factors": []
        },
        {
            "opp_code": "OPP-2026-042",
            "lead_code": "PL-2026-1012", # Narayana Health
            "title": "Cardiovascular Stent & Perfusion Consumables Rate Contract — Narayana Health",
            "therapeutic_area": "Cardiology",
            "product_lines": ["Drug-Eluting Stents", "Catheter Consumables", "Hemodynamic Stabilizers"],
            "deal_value_inr": 8500000.0,
            "stage": OpportunityStageEnum.COMMERCIAL_PROPOSAL.value,
            "conversion_prob": 82.0,
            "days_in_stage": 4,
            "is_stalled": False,
            "risk_level": "Low",
            "risk_factors": []
        },
        {
            "opp_code": "OPP-2026-043",
            "lead_code": "PL-2026-1013", # Tata Memorial Hospital
            "title": "Institutional Biosimilars & Cytotoxic Rate Tender — Tata Memorial Hospital",
            "therapeutic_area": "Oncology",
            "product_lines": ["Biosimilar Monoclonal Antibodies", "Central Cytotoxic Pharmacy Kits"],
            "deal_value_inr": 12500000.0,
            "stage": OpportunityStageEnum.CONTRACT_PROCUREMENT.value,
            "conversion_prob": 90.0,
            "days_in_stage": 8,
            "is_stalled": False,
            "risk_level": "Low",
            "risk_factors": ["Pending government tender committee final signature"]
        },
        {
            "opp_code": "OPP-2026-044",
            "lead_code": "PL-2026-1014", # Dr Lal PathLabs
            "title": "Automated Chemiluminescence Reagents — Dr Lal PathLabs",
            "therapeutic_area": "Diagnostics",
            "product_lines": ["Chemiluminescence Assay Reagents", "RT-PCR Viral Diagnostic Kits"],
            "deal_value_inr": 7200000.0,
            "stage": OpportunityStageEnum.SCIENTIFIC_ENGAGEMENT.value,
            "conversion_prob": 58.0,
            "days_in_stage": 5,
            "is_stalled": False,
            "risk_level": "Medium",
            "risk_factors": ["Evaluation protocol pending NABL validation"]
        },
        {
            "opp_code": "OPP-2026-045",
            "lead_code": "PL-2026-1015", # Apollo Chennai (STALLED Opportunity!)
            "title": "Cardiovascular Emergency Formulations — Apollo Hospitals Greams Road",
            "therapeutic_area": "Cardiology",
            "product_lines": ["Cardioprotective Injectables", "Micro-catheters"],
            "deal_value_inr": 4200000.0,
            "stage": OpportunityStageEnum.PRODUCT_EVALUATION.value,
            "conversion_prob": 42.0,
            "days_in_stage": 19, # Stalled > 14 days
            "is_stalled": True,
            "stalled_reason": "Clinical trial evaluation stalled for 19 days due to head of cath lab transition. No stage progression recorded.",
            "risk_level": "High",
            "risk_factors": [
                "Stalled > 14 days without committee approval",
                "Competing distributor offering 15% promotional credit",
                "Requires Medical Science Liaison intervention"
            ]
        },
        {
            "opp_code": "OPP-2026-046",
            "lead_code": "PL-2026-1018", # MedPlus Distribution
            "title": "Pediatric & Influenza Vaccine Regional Supply — MedPlus Distribution",
            "therapeutic_area": "Vaccines",
            "product_lines": ["Pediatric Hexavalent Vaccine", "Adult Quadrivalent Influenza"],
            "deal_value_inr": 9500000.0,
            "stage": OpportunityStageEnum.COMMERCIAL_PROPOSAL.value,
            "conversion_prob": 76.0,
            "days_in_stage": 7,
            "is_stalled": False,
            "risk_level": "Medium",
            "risk_factors": ["Distributor margin negotiation (requested 11% vs standard 8%)"]
        },
        {
            "opp_code": "OPP-2026-047",
            "lead_code": "PL-2026-1020", # National Institute of Virology
            "title": "GMP Adjuvants & Vector Delivery Systems — NIV Pune",
            "therapeutic_area": "Vaccines",
            "product_lines": ["GMP Grade Adjuvant Emulsions", "Cold-Chain IOT Sensors"],
            "deal_value_inr": 15000000.0,
            "stage": OpportunityStageEnum.CLOSED_WON.value,
            "conversion_prob": 100.0,
            "days_in_stage": 2,
            "is_stalled": False,
            "risk_level": "Low",
            "risk_factors": []
        }
    ]

    for opp_raw in opportunities_data:
        lead_obj = saved_leads.get(opp_raw["lead_code"])
        if not lead_obj:
            continue
        
        opp = Opportunity(
            opportunity_code=opp_raw["opp_code"],
            lead_id=lead_obj.id,
            assigned_rep_id=lead_obj.assigned_rep_id,
            title=opp_raw["title"],
            therapeutic_area=opp_raw["therapeutic_area"],
            product_lines=opp_raw["product_lines"],
            deal_value_inr=opp_raw["deal_value_inr"],
            stage=opp_raw["stage"],
            conversion_probability_pct=opp_raw["conversion_prob"],
            days_in_current_stage=opp_raw["days_in_stage"],
            is_stalled=opp_raw["is_stalled"],
            stalled_reason=opp_raw.get("stalled_reason"),
            risk_level=opp_raw["risk_level"],
            risk_factors=opp_raw["risk_factors"],
            next_best_action=copilot_service.recommend_next_best_action(lead_obj, None),
            executive_summary=copilot_service.generate_lead_summary(lead_obj),
            meeting_prep_brief=str(copilot_service.generate_meeting_prep_brief(lead_obj, None)),
            created_at=datetime.utcnow() - timedelta(days=opp_raw["days_in_stage"] + 10),
            updated_at=datetime.utcnow() - timedelta(days=opp_raw["days_in_stage"])
        )
        db.add(opp)
        lead_obj.status = LeadStatusEnum.CONVERTED.value
    db.commit()

    # 4. Notifications & Audit Logs
    notifs = [
        Notification(
            title="Stalled Opportunity Alert: Apollo Hospitals Chennai",
            message="Cardiovascular Emergency Formulations opportunity (₹42 Lakhs) has been in Product Evaluation for 19 days without activity. Next Best Action: Schedule executive clinical detailing.",
            notification_type="stalled_alert",
            recipient_role="Sales Manager",
            is_read=False
        ),
        Notification(
            title="High-Priority Lead: Narayana Institute of Cardiac Sciences",
            message="Classified as HOT lead (Score 94.2/100). Submitted formal Tender/RFP for ₹85 Lakhs cardiology portfolio in Bengaluru Urban.",
            notification_type="high_priority_lead",
            recipient_role="Sales Manager",
            is_read=False
        ),
        Notification(
            title="Duplicate Inquiry Flagged: Manipal Hospitals Bengaluru",
            message="Duplicate inquiry from Dr. Arvind Swaminathan matched existing account PL-2026-1011 (98% confidence). Merging recommended.",
            notification_type="compliance_flag",
            recipient_role="Sales Manager",
            is_read=False
        ),
        Notification(
            title="New Lead Assignment: Manipal Hospital Bengaluru",
            message="Lead PL-2026-1011 (Oncology - Hot) assigned to Rajesh Varma based on territory and oncology specialization.",
            notification_type="assignment",
            recipient_role="Sales Rep",
            recipient_id=rep_map["REP-BLR-01"].id,
            is_read=True
        )
    ]
    for n in notifs:
        db.add(n)

    # Audit Logs
    audits = [
        AuditLog(
            entity_type="Lead",
            entity_id=saved_leads["PL-2026-1011"].id,
            entity_name="Manipal Hospital Old Airport Road",
            action="Captured & Scored",
            actor_role="AI System",
            actor_name="Intake Pipeline",
            details={"lead_code": "PL-2026-1011", "score": 92.5, "tier": "Hot"},
            compliance_note="UCPMP Consent verified. Direct HCP opt-in active."
        ),
        AuditLog(
            entity_type="Lead",
            entity_id=saved_leads["PL-2026-1011"].id,
            entity_name="Manipal Hospital Old Airport Road",
            action="Assigned",
            actor_role="Sales Manager",
            actor_name="Dr. S. K. Mehta (VP Sales)",
            details={"rep_name": "Rajesh Varma", "rep_code": "REP-BLR-01", "territory": "Bengaluru Urban"},
            compliance_note="Assigned based on geographic proximity and oncology therapeutic specialization."
        ),
        AuditLog(
            entity_type="Lead",
            entity_id=saved_leads["PL-2026-1013"].id,
            entity_name="Tata Memorial Hospital Parel",
            action="Captured & Scored",
            actor_role="AI System",
            actor_name="Intake Pipeline",
            details={"lead_code": "PL-2026-1013", "score": 96.0, "tier": "Hot"},
            compliance_note="UCPMP Consent recorded: Promotional communication restricted per government hospital guidelines."
        ),
        AuditLog(
            entity_type="Lead",
            entity_id=saved_leads["PL-2026-1026"].id,
            entity_name="Manipal Hospitals Bengaluru",
            action="Duplicate Detected",
            actor_role="AI System",
            actor_name="Deduplication Engine",
            details={"matched_primary_lead": "PL-2026-1011", "confidence": 0.98, "fields": ["email", "phone", "org"]},
            compliance_note="Flagged for manager review to prevent multiple rep contacts to same prospect."
        )
    ]
    for a in audits:
        db.add(a)

    # 5. Field Sales Interactions & Sample Drug Distributions (UCPMP Clause 7)
    interactions_data = [
        Interaction(
            lead_id=saved_leads["PL-2026-1011"].id,
            rep_id=rep_map["REP-BLR-01"].id,
            channel="In-Person Detailing",
            summary="Clinical detailing on targeted monoclonal antibody regimens with HOD Oncology.",
            notes="Dr. Swaminathan reviewed Phase III trial survival data. Requested clinical batch samples for laboratory test-run.",
            sentiment="Positive",
            outcome="Sample handed over; formulary committee discussion scheduled.",
            physician_name="Dr. Arvind Swaminathan",
            physician_reg_no="KMC-58921-A",
            sample_batch_no="ONCO-2026-B812",
            sample_units=2,
            next_visit_date=datetime.utcnow() + timedelta(days=7),
            created_at=datetime.utcnow() - timedelta(days=2)
        ),
        Interaction(
            lead_id=saved_leads["PL-2026-1013"].id,
            rep_id=rep_map["REP-BOM-02"].id,
            channel="Scientific Discussion",
            summary="Presentation of biosimilar safety dossier at Tata Memorial pediatric oncology wing.",
            notes="Strict non-promotional academic interaction. Handed peer-reviewed published monographs. No commercial samples distributed per government hospital charter.",
            sentiment="Positive",
            outcome="Dossier submitted for rate-tender technical committee review.",
            physician_name="Dr. Shripad Banavali",
            physician_reg_no="MMC-19842-M",
            sample_batch_no=None,
            sample_units=0,
            next_visit_date=datetime.utcnow() + timedelta(days=12),
            created_at=datetime.utcnow() - timedelta(days=3)
        ),
        Interaction(
            lead_id=saved_leads["PL-2026-1014"].id,
            rep_id=rep_map["REP-DEL-03"].id,
            channel="Product Demo",
            summary="Demonstration of automated CLIA immunoassay reagent stability and throughput speed.",
            notes="Lab Quality Director evaluated batch precision tests. Handed 1 control calibration cartridge.",
            sentiment="Positive",
            outcome="Quality committee validation underway.",
            physician_name="Dr. Vandana Lal",
            physician_reg_no="DMC-34190-D",
            sample_batch_no="IVD-2026-C441",
            sample_units=1,
            next_visit_date=datetime.utcnow() + timedelta(days=5),
            created_at=datetime.utcnow() - timedelta(days=4)
        ),
        Interaction(
            lead_id=saved_leads["PL-2026-1015"].id,
            rep_id=rep_map["REP-MAA-05"].id,
            channel="In-Person Detailing",
            summary="Follow up on catheter lab consumables evaluation with senior interventional cardiologist.",
            notes="Doctor noted transition in cath lab leadership. Hesitant on current multi-year rate contract exit terms.",
            sentiment="Hesitant",
            outcome="Escalated as Stalled Opportunity; Medical Science Liaison meeting requested.",
            physician_name="Dr. Prathap C. Reddy's Clinical Office",
            physician_reg_no="TNC-82190-E",
            sample_batch_no="CARD-2026-A119",
            sample_units=2,
            next_visit_date=datetime.utcnow() + timedelta(days=3),
            created_at=datetime.utcnow() - timedelta(days=5)
        )
    ]
    for inter in interactions_data:
        db.add(inter)

    db.commit()
    print("Database seeding completed successfully.")
    db.close()

if __name__ == "__main__":
    seed_database()
