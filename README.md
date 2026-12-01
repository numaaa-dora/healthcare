# PharmaLead AI

**Life Sciences Lead Management, Qualification, Smart Assignment, and Opportunity Acceleration Platform**

PharmaLead AI is an enterprise-grade full-stack platform purpose-built for the pharmaceutical, biotechnology, medical devices, and diagnostics sectors. It unifies omnichannel prospect intake across Healthcare Professionals (HCPs), hospitals, diagnostic lab chains, pharmacies, research institutes, and distributors into a single compliant pipeline.

---

## Key Highlights & Core Capabilities

- **Intelligent Omnichannel Intake**: Web forms, bulk CSV event imports, unstructured business card / transcription NLP parser, and CRM webhook ingestion.
- **Automated Deduplication**: Normalized phone, email, and fuzzy institutional matching preventing duplicate rep outreach across enterprise hospital groups.
- **Explainable AI (XAI) Lead Scoring**: Calibrated scikit-learn ML pipeline computing 0–100 quality scores, conversion probabilities, and Hot/Warm/Cold tiers with transparent feature contributions.
- **Smart Representative Routing**: Multi-attribute recommendation engine matching reps on territory proximity, therapeutic specialization (Oncology, Cardiology, Diagnostics, Vaccines, Nephrology), customer segment expertise, current workload capacity, and win rate.
- **Opportunity Acceleration**: Stalled opportunity detection (>14 days in stage), Next Best Action (NBA) directives with recommended communication channels and timelines, clinical meeting prep briefs, and tailored outreach pitches.
- **Grounded Sales Copilot**: Contextual Q&A assistant for formulary rules, competitor objections, pricing tiers, and clinical queries (runs deterministically with rule fallbacks or connects to an OpenAI/Azure OpenAI endpoint).
- **Pharma Regulatory Governance**: Enforces the Uniform Code for Pharmaceuticals Marketing Practices (UCPMP) and Drugs & Cosmetics Act rules, managing HCP consent opt-in, promotional vs. scientific restrictions, and an immutable 5-year audit trail.

---

## System Architecture

```mermaid
flowchart TD
    subgraph Intake["1. Omnichannel Lead Intake"]
        A1[Web Intake Form] --> Dedupe[Deduplication & Normalization Engine]
        A2[Business Card / Text NLP Parser] --> Dedupe
        A3[Bulk CSV Event Upload] --> Dedupe
        A4[CRM Webhook Ingestion] --> Dedupe
    end

    subgraph Intelligence["2. AI Lead Qualification & XAI"]
        Dedupe --> ML[ML Scoring Engine<br/>RandomForest + Logistic Calibration]
        ML --> XAI[Explainability Engine<br/>Feature Contributions & Rationales]
        XAI --> Tier[Lead Tiering: Hot / Warm / Cold]
    end

    subgraph Assignment["3. Smart Representative Routing"]
        Tier --> Router[Multi-Attribute Routing Algorithm]
        Router --> Reps[(Sales Rep Profile & Workload DB)]
        Router --> Assign[Territory & Specialty Match with Explanation Badges]
    end

    subgraph Acceleration["4. Opportunity Acceleration & Copilot"]
        Assign --> Opps[Opportunity Funnel & Stalled Deal Detector]
        Opps --> NBA[Next Best Action Engine<br/>Action, Channel, Timeline]
        Opps --> Brief[Clinical Meeting Prep Brief]
        Opps --> Copilot[Grounded AI Sales Copilot]
    end

    subgraph Governance["5. Compliance & Analytics"]
        Opps --> Dashboard[Real-time Executive Analytics]
        Assign --> Audit[Immutable UCPMP Audit Trail]
        Tier --> Audit
    end
```

---

## Project Structure

```
healthcare/
├── backend/
│   ├── alembic/                # Alembic database migrations
│   │   ├── versions/           # Versioned migration scripts
│   │   └── env.py              # Alembic environment runner
│   ├── app/
│   │   ├── models/             # SQLAlchemy ORM models
│   │   │   ├── lead.py         # Lead schema & qualification metadata
│   │   │   ├── sales_rep.py    # Representative territories & capacities
│   │   │   ├── opportunity.py  # Funnel stages, stalled flags, NBA
│   │   │   ├── audit_log.py    # Compliance & audit trail entries
│   │   │   ├── notification.py # In-app operational alerts
│   │   │   └── interaction.py  # HCP interaction logging
│   │   ├── routers/            # FastAPI REST endpoints
│   │   │   ├── leads.py        # Lead capture, intake, deduplication
│   │   │   ├── assignment.py   # Rep ranking & assignment
│   │   │   ├── opportunities.py# Pipeline, meeting briefs, copilot
│   │   │   ├── analytics.py    # Executive KPI dashboard
│   │   │   └── compliance.py   # UCPMP audit logs & notifications
│   │   ├── schemas/            # Pydantic v2 validation models
│   │   ├── services/           # AI, ML, & business engines
│   │   │   ├── ml_engine.py    # Scikit-learn scoring & conversion model
│   │   │   ├── explainability.py# XAI feature attribution breakdown
│   │   │   ├── deduplication.py# Fuzzy matching & phone normalization
│   │   │   ├── assignment_engine.py # Multi-criteria ranking engine
│   │   │   ├── copilot_service.py   # GenAI & deterministic clinical briefs
│   │   │   ├── nlp_extractor.py     # Unstructured card/note NLP parser
│   │   │   └── compliance_service.py# UCPMP consent & audit logging
│   │   ├── config.py           # Application settings & environment vars
│   │   ├── database.py         # Database engine & session maker
│   │   ├── seed.py             # Realistic Indian healthcare seed records
│   │   └── main.py             # FastAPI app with CORS & lifecycle hooks
│   ├── requirements.txt        # Backend dependencies
│   ├── .env.example            # Example configuration
│   └── alembic.ini             # Alembic configuration
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Header.jsx                # Top bar, role switcher, alerts
│   │   │   ├── DashboardView.jsx         # Executive KPI & forecast metrics
│   │   │   ├── LeadCaptureView.jsx       # Multi-channel intake center
│   │   │   ├── LeadQueueView.jsx         # Lead queue, filters, dedupe flags
│   │   │   ├── OpportunityPipelineView.jsx# Kanban, NBA, briefs, Copilot
│   │   │   ├── ComplianceAuditView.jsx   # UCPMP consent audit & CSV export
│   │   │   ├── LeadDetailModal.jsx       # XAI score inspector & merge
│   │   │   └── SmartAssignmentModal.jsx  # Ranked reps & routing breakdown
│   │   ├── services/
│   │   │   └── api.js                    # API client wrapper
│   │   ├── App.jsx                       # Root application container
│   │   ├── main.jsx                      # Vite React entry point
│   │   └── index.css                     # Tailwind CSS styling
│   ├── index.html                        # Application HTML shell
│   ├── package.json                      # Frontend dependencies & scripts
│   ├── tailwind.config.js                # Tailwind theme customization
│   └── vite.config.js                    # Vite bundler & API proxy configuration
│
└── README.md                             # Technical documentation
```

---

## Getting Started & Local Setup

### Prerequisites
- Python 3.9+
- Node.js 18+ and npm

### 1. Backend Setup

```bash
cd backend

# Create and activate virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run migrations (Optional: startup automatically initializes tables)
PYTHONPATH=. alembic upgrade head

# Seed database with realistic Indian healthcare records
PYTHONPATH=. python app/seed.py

# Start the FastAPI server
PYTHONPATH=. uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```
API docs will be live at `http://127.0.0.1:8000/docs`.

### 2. Frontend Setup

```bash
cd frontend

# Install npm dependencies
npm install

# Start Vite development server
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## Environment Variables

Configure backend settings via `backend/.env`:

| Variable | Default Value | Description |
|---|---|---|
| `DATABASE_URL` | `sqlite:///./pharmalead.db` | SQLAlchemy connection string (SQLite by default, supports PostgreSQL: `postgresql://user:password@localhost:5432/pharmalead`) |
| `OPENAI_API_KEY` | *(empty)* | Optional OpenAI/Azure API key. If empty, the platform seamlessly uses deterministic clinical rule fallbacks. |
| `OPENAI_BASE_URL`| `https://api.openai.com/v1` | Custom LLM proxy or Azure endpoint |
| `LLM_MODEL` | `gpt-4o-mini` | LLM model identifier |
| `PORT` | `8000` | Backend port |
| `HOST` | `0.0.0.0` | Backend bind host |

---

## API Endpoints Summary

### Leads (`/api/leads`)
- `POST /api/leads` — Create and score lead; runs deduplication, XAI qualification, and triggers manager alerts for Hot leads.
- `GET /api/leads` — List leads with optional filtering by `territory`, `tier`, `status`, `therapeutic_area`, and `search`.
- `GET /api/leads/{id}` — Fetch lead details with XAI score breakdown and duplicate references.
- `POST /api/leads/parse-text` — NLP extraction of unstructured text/card note into structured lead attributes.
- `POST /api/leads/bulk-upload` — Multi-record CSV upload with batch scoring and deduplication.
- `POST /api/leads/{id}/resolve-duplicate` — Merge duplicate record or mark as distinct subsidiary.
- `POST /api/leads/{id}/convert` — Convert qualified lead to an active commercial Opportunity.

### Assignment (`/api/assignment`)
- `GET /api/assignment/representatives` — List sales representatives with coverage and workload stats.
- `GET /api/assignment/recommendations/{lead_id}` — Ranked sales reps with match score breakdown (territory, specialty, workload, win rate).
- `POST /api/assignment/{lead_id}/assign` — Assign or reassign lead to representative and log audit trail.

### Opportunities (`/api/opportunities`)
- `GET /api/opportunities` — List active opportunities with stage, conversion probability, and stalled flags.
- `GET /api/opportunities/{id}` — Opportunity detail with executive summary and Next Best Action.
- `PATCH /api/opportunities/{id}/stage` — Update deal stage, advance velocity, and recalculate risk factors.
- `GET /api/opportunities/{id}/brief` — Generate clinical meeting prep brief and tailored outreach pitch.
- `POST /api/opportunities/copilot-chat` — Grounded Q&A Copilot for pricing, compliance, and accounts.

### Auth & Personas (`/api/auth`)
- `GET /api/auth/profiles` — List demo role profiles (Sales Manager, Field Sales Reps, Compliance Officer).
- `POST /api/auth/login` — Authenticate and establish role session.

### Field Sales & Detailing Visits (`/api/leads/{id}/interactions`)
- `POST /api/leads/{id}/interactions` — Record in-person doctor visit / detailing call, clinician sentiment, and sample batch distributions.
- `GET /api/leads/{id}/interactions` — Retrieve full historical detailing touchpoints and doctor feedback for a lead.

### Analytics & Compliance (`/api/analytics`, `/api/compliance`)
- `GET /api/analytics/dashboard` — Executive KPIs, weighted pipeline (INR), funnel stages, therapeutic distribution, and rep workload.
- `GET /api/compliance/audit-logs` — Immutable audit trail with actor, action, and timestamp.
- `GET /api/compliance/metrics` — Consent opt-in rates, promotional communication distribution, and regulatory status.
- `GET /api/compliance/samples-audit` — Statutory doctor drug sample ledger under UCPMP Clause 7.
- `POST /api/compliance/validate-outreach` — Real-time UCPMP 2024 compliance checker detecting gifts, hospitality, trips, and non-promotional restrictions.
- `GET /api/compliance/notifications` — In-app operational alerts (stalled accounts, duplicates, high-priority leads).

---

## Dataset Attribution & Clinical Context

The built-in seed dataset accurately reflects the Indian healthcare ecosystem:
- **Major Hospital Networks**: Manipal Hospitals (Bengaluru), Narayana Institute of Cardiac Sciences (Bengaluru), Tata Memorial Hospital (Mumbai), Apollo Hospitals (Chennai), Fortis Healthcare (Delhi NCR), Medanta The Medicity (Gurugram), Max Super Speciality (Saket).
- **Diagnostic Laboratory Chains**: Dr Lal PathLabs National Reference Lab, Neuberg Diagnostics, SRL Diagnostics, Metropolis Healthcare.
- **Distributors & Research Centers**: MedPlus Health Services Distribution (Hyderabad), National Institute of Virology (Pune).
- **Therapeutic Domains**: Oncology (Targeted Biologics, Monoclonal Antibodies), Cardiology (Drug-Eluting Stents, Anti-platelet Regimens), In-Vitro Diagnostics & Reagents (CLIA, RT-PCR), Vaccines (Cold-Chain Biologicals), Nephrology (Dialysis Consumables).
- **Compliance Baseline**: Uniform Code for Pharmaceuticals Marketing Practices (UCPMP) enforced with consent opt-in logs and promotional restrictions on academic/government facilities.
