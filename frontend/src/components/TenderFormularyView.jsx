import React, { useState } from 'react';
import { 
  Building2, 
  FileCheck, 
  Calendar, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  Users, 
  ShieldCheck, 
  TrendingUp, 
  DollarSign, 
  ChevronRight, 
  ArrowRight, 
  Check, 
  AlertCircle, 
  HelpCircle, 
  FileText, 
  Download, 
  Filter, 
  Search, 
  Send, 
  Sparkles,
  Award,
  Layers,
  Edit3,
  Save,
  RefreshCw,
  MapPin,
  ClipboardList
} from 'lucide-react';

const FORMULARY_STAGES = [
  { id: 1, title: 'Dossier Submitted', description: 'Clinical dossier and trial monograph submitted to medical secretariat' },
  { id: 2, title: 'P&T Committee Review', description: 'Pharmacy & Therapeutics committee evaluating clinical efficacy and safety' },
  { id: 3, title: 'Commercial Negotiation', description: 'Rate contract, volume tiers, and distributor margin negotiation' },
  { id: 4, title: 'Approved on Formulary', description: 'Institutional formulary code issued; eligible for automated hospital orders' }
];

const INITIAL_TENDERS = [
  {
    id: 'TND-2026-089',
    title: 'Annual Oncology Consumables & Biosimilars Rate Contract',
    institution: 'Kidwai Memorial Institute of Oncology',
    territory: 'Bengaluru Urban',
    therapeuticArea: 'Oncology',
    contractValueLakhs: 360,
    deadlineDate: '2026-12-04',
    deadlineDisplay: 'Due in 3 days (Dec 4, 2026)',
    urgencyLevel: 'urgent', // 'urgent' (red), 'medium' (amber), 'submitted' (green)
    isSubmitted: false,
    documents: {
      technicalBid: true,
      clinicalDossier: true,
      ucpmpCertificate: true,
      priceBid: false
    },
    formularyStage: 2, // P&T Review
    stakeholders: {
      hod: {
        title: 'Head of Department (HOD)',
        name: 'Dr. Priya Raghavan',
        department: 'Medical Oncology',
        status: 'Approved',
        notes: 'Phase III clinical trial equivalence verified for advanced NSCLC protocol. Approved inclusion.',
        lastUpdated: '2026-11-29T10:15:00Z',
        updatedBy: 'Rajesh Varma'
      },
      ms: {
        title: 'Medical Superintendent (MS)',
        name: 'Dr. H. N. Mallesh',
        department: 'Medical Administration',
        status: 'Approved',
        notes: 'Government institutional ethics clearance and non-commercial scientific monograph endorsed.',
        lastUpdated: '2026-11-28T14:30:00Z',
        updatedBy: 'Rajesh Varma'
      },
      pharmacy: {
        title: 'Chief Pharmacist / Stores',
        name: 'Smt. K. Geetha',
        department: 'Central Pharmacy & Cold Chain',
        status: 'Pending Review',
        notes: 'Verifying 2-8°C cold chain buffer capacity for 60-day inventory holding. Meeting scheduled tomorrow.',
        lastUpdated: '2026-11-30T11:00:00Z',
        updatedBy: 'Ananya Deshmukh'
      },
      purchase: {
        title: 'Purchase & Finance Committee',
        name: 'Shri R. Venkatraman',
        department: 'Finance & Tender Board',
        status: 'Pending Review',
        notes: 'Reviewing statutory L1 ceiling price and institutional volume discounts. Price bid pending final sign-off.',
        lastUpdated: '2026-11-30T16:20:00Z',
        updatedBy: 'Ananya Deshmukh'
      }
    }
  },
  {
    id: 'TND-2026-114',
    title: 'Institutional Cardiology Interventions & Stents Annual RFP',
    institution: 'Medanta The Medicity',
    territory: 'Delhi NCR',
    therapeuticArea: 'Cardiology',
    contractValueLakhs: 420,
    deadlineDate: '2026-12-13',
    deadlineDisplay: 'Due in 12 days (Dec 13, 2026)',
    urgencyLevel: 'medium',
    isSubmitted: false,
    documents: {
      technicalBid: true,
      clinicalDossier: true,
      ucpmpCertificate: false,
      priceBid: false
    },
    formularyStage: 3, // Commercial Negotiation
    stakeholders: {
      hod: {
        title: 'Head of Department (HOD)',
        name: 'Dr. Naresh Trehan / Cardiology Faculty',
        department: 'Cardiology & Cath Lab',
        status: 'Approved',
        notes: 'Cath Lab trials demonstrated high trackability and zero acute recoil. Recommended for formulary.',
        lastUpdated: '2026-11-25T11:30:00Z',
        updatedBy: 'Vikramaditya Rao'
      },
      ms: {
        title: 'Medical Superintendent (MS)',
        name: 'Dr. Sanjeev Bagai',
        department: 'Clinical Governance',
        status: 'Approved',
        notes: 'Institutional compliance audit and NABH quality benchmarks satisfied.',
        lastUpdated: '2026-11-26T09:45:00Z',
        updatedBy: 'Vikramaditya Rao'
      },
      pharmacy: {
        title: 'Chief Pharmacist / Stores',
        name: 'Mr. Arun Gupta',
        department: 'Hospital Pharmacy',
        status: 'Approved',
        notes: 'RFID smart shelf consignment stock agreement accepted by supplier.',
        lastUpdated: '2026-11-28T16:00:00Z',
        updatedBy: 'Vikramaditya Rao'
      },
      purchase: {
        title: 'Purchase & Finance Committee',
        name: 'Commercial Procurement Board',
        department: 'Supply Chain Management',
        status: 'Pending Review',
        notes: 'Finalizing 60-day payment cycle and tier-2 volume discount structure.',
        lastUpdated: '2026-11-30T14:10:00Z',
        updatedBy: 'Ananya Deshmukh'
      }
    }
  },
  {
    id: 'TND-2026-142',
    title: 'Diagnostic Reagents & Molecular Biology Extraction Kits Tender',
    institution: 'National Institute of Virology',
    territory: 'Pune / Maharashtra',
    therapeuticArea: 'Diagnostics',
    contractValueLakhs: 185,
    deadlineDate: '2026-12-07',
    deadlineDisplay: 'Due in 6 days (Dec 7, 2026)',
    urgencyLevel: 'urgent',
    isSubmitted: false,
    documents: {
      technicalBid: true,
      clinicalDossier: true,
      ucpmpCertificate: true,
      priceBid: true
    },
    formularyStage: 1, // Dossier Submitted
    stakeholders: {
      hod: {
        title: 'Head of Department (HOD)',
        name: 'Dr. Shailesh Pawar',
        department: 'Viral Genomics & Surveillance',
        status: 'Approved',
        notes: 'Sensitivity benchmarks (99.4%) verified in blinded validation testing.',
        lastUpdated: '2026-11-27T15:00:00Z',
        updatedBy: 'Dr. Priya Nair'
      },
      ms: {
        title: 'Medical Superintendent (MS)',
        name: 'Institutional Biosafety Board',
        department: 'Biosafety & Quality Assurance',
        status: 'Pending Review',
        notes: 'Assessing BSL-3 containment compatibility for extraction reagents.',
        lastUpdated: '2026-11-29T12:00:00Z',
        updatedBy: 'Dr. Priya Nair'
      },
      pharmacy: {
        title: 'Chief Pharmacist / Stores',
        name: 'Stores & Inventory Officer',
        department: 'Central Cold Repository',
        status: 'Pending Review',
        notes: 'Requires batch release inspection certificates for each lot.',
        lastUpdated: '2026-11-29T13:30:00Z',
        updatedBy: 'Dr. Priya Nair'
      },
      purchase: {
        title: 'Purchase & Finance Committee',
        name: 'Central Tender Committee',
        department: 'Autonomous Institute Procurement',
        status: 'Not Contacted',
        notes: 'Will evaluate financial quotes following technical qualification report.',
        lastUpdated: '2026-11-26T10:00:00Z',
        updatedBy: 'Dr. Priya Nair'
      }
    }
  },
  {
    id: 'TND-2026-076',
    title: 'Targeted Chemotherapy & Biologics Formulary Indent',
    institution: 'Tata Memorial Hospital Parel',
    territory: 'Mumbai Metro',
    therapeuticArea: 'Oncology',
    contractValueLakhs: 550,
    deadlineDate: '2026-11-28',
    deadlineDisplay: 'Submitted & Awarded',
    urgencyLevel: 'submitted',
    isSubmitted: true,
    documents: {
      technicalBid: true,
      clinicalDossier: true,
      ucpmpCertificate: true,
      priceBid: true
    },
    formularyStage: 4, // Approved on Hospital Formulary
    stakeholders: {
      hod: {
        title: 'Head of Department (HOD)',
        name: 'Dr. S. Banavali',
        department: 'Medical Oncology & Stem Cell',
        status: 'Approved',
        notes: 'Full institutional formulary inclusion recommended; incorporated into clinical protocols.',
        lastUpdated: '2026-11-24T11:00:00Z',
        updatedBy: 'Dr. Priya Nair'
      },
      ms: {
        title: 'Medical Superintendent (MS)',
        name: 'Director Office',
        department: 'Institutional Governance',
        status: 'Approved',
        notes: 'Regulatory compliance verified with zero discrepancy.',
        lastUpdated: '2026-11-25T14:00:00Z',
        updatedBy: 'Dr. Priya Nair'
      },
      pharmacy: {
        title: 'Chief Pharmacist / Stores',
        name: 'Head of Clinical Pharmacy',
        department: 'Hospital Pharmacy',
        status: 'Approved',
        notes: 'Formulary Code FORM-ONC-2026-44 created in hospital ERP. First consignment received.',
        lastUpdated: '2026-11-27T10:00:00Z',
        updatedBy: 'Dr. Priya Nair'
      },
      purchase: {
        title: 'Purchase & Finance Committee',
        name: 'Director of Administration',
        department: 'Central Tenders',
        status: 'Approved',
        notes: 'Formal award letter issued for 24-month rate contract.',
        lastUpdated: '2026-11-28T16:00:00Z',
        updatedBy: 'Dr. Priya Nair'
      }
    }
  },
  {
    id: 'TND-2026-103',
    title: 'Tertiary Care Nephrology & Biologics Formulary Indent',
    institution: 'Manipal Hospital Old Airport Road',
    territory: 'Bengaluru Urban',
    therapeuticArea: 'Nephrology',
    contractValueLakhs: 210,
    deadlineDate: '2026-12-19',
    deadlineDisplay: 'Due in 18 days (Dec 19, 2026)',
    urgencyLevel: 'medium',
    isSubmitted: false,
    documents: {
      technicalBid: true,
      clinicalDossier: true,
      ucpmpCertificate: false,
      priceBid: false
    },
    formularyStage: 2, // P&T Review
    stakeholders: {
      hod: {
        title: 'Head of Department (HOD)',
        name: 'Dr. H. Sudarshan Ballal',
        department: 'Nephrology & Renal Transplant',
        status: 'Approved',
        notes: 'Excellent dialysis membrane clearance and biocompatibility profile.',
        lastUpdated: '2026-11-26T16:00:00Z',
        updatedBy: 'Rajesh Varma'
      },
      ms: {
        title: 'Medical Superintendent (MS)',
        name: 'Medical Directorate',
        department: 'Hospital Administration',
        status: 'Pending Review',
        notes: 'Awaiting annual UCPMP ethical marketing certification renewal.',
        lastUpdated: '2026-11-28T11:20:00Z',
        updatedBy: 'Rajesh Varma'
      },
      pharmacy: {
        title: 'Chief Pharmacist / Stores',
        name: 'Formulary & Purchase Head',
        department: 'Pharmacy Operations',
        status: 'Objection Raised',
        notes: 'Requested unit-dose packaging to prevent floor stock wastage. Rep to clarify packaging specs.',
        lastUpdated: '2026-11-29T14:40:00Z',
        updatedBy: 'Rajesh Varma'
      },
      purchase: {
        title: 'Purchase & Finance Committee',
        name: 'Group Procurement Directorate',
        department: 'Corporate Supply Chain',
        status: 'Not Contacted',
        notes: 'Pending resolution of pharmacy unit packaging objection before commercial meeting.',
        lastUpdated: '2026-11-25T10:00:00Z',
        updatedBy: 'Rajesh Varma'
      }
    }
  }
];

export default function TenderFormularyView({ 
  currentRole, 
  currentUser, 
  opportunities = [], 
  selectedAccountCode = null, 
  onAddAuditEntry,
  onNavigatePipeline 
}) {
  const [tenders, setTenders] = useState(INITIAL_TENDERS);
  const [selectedTenderId, setSelectedTenderId] = useState(
    selectedAccountCode 
      ? (INITIAL_TENDERS.find(t => t.institution.toLowerCase().includes(selectedAccountCode.toLowerCase()))?.id || INITIAL_TENDERS[0].id)
      : INITIAL_TENDERS[0].id
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [therapeuticFilter, setTherapeuticFilter] = useState('All');

  // Editing notes state
  const [editingStakeholderKey, setEditingStakeholderKey] = useState(null);
  const [tempNote, setTempNote] = useState('');

  const selectedTender = tenders.find(t => t.id === selectedTenderId) || tenders[0];

  // Filtering for Sales Rep (Rajesh Varma - Bengaluru territory)
  const filteredTenders = tenders.filter(t => {
    if (currentRole === 'Sales Rep' && t.territory !== 'Bengaluru Urban') {
      return false;
    }
    if (statusFilter === 'Urgent' && t.urgencyLevel !== 'urgent') return false;
    if (statusFilter === 'Submitted' && !t.isSubmitted) return false;
    if (statusFilter === 'In Progress' && (t.urgencyLevel === 'submitted' || t.isSubmitted)) return false;
    if (therapeuticFilter !== 'All' && t.therapeuticArea !== therapeuticFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchInst = t.institution.toLowerCase().includes(q);
      const matchTitle = t.title.toLowerCase().includes(q);
      const matchId = t.id.toLowerCase().includes(q);
      if (!matchInst && !matchTitle && !matchId) return false;
    }
    return true;
  });

  // Calculate high-level KPIs
  const totalValueCr = (tenders.reduce((acc, t) => acc + t.contractValueLakhs, 0) / 100).toFixed(2);
  const urgentCount = tenders.filter(t => t.urgencyLevel === 'urgent' && !t.isSubmitted).length;
  const approvedCount = tenders.filter(t => t.formularyStage === 4).length;

  // Toggle Document Readiness
  const handleToggleDocument = (tenderId, docKey) => {
    setTenders(prev => prev.map(t => {
      if (t.id === tenderId) {
        const updatedDocs = { ...t.documents, [docKey]: !t.documents[docKey] };
        
        // Log to Compliance Audit Trail
        if (onAddAuditEntry) {
          const docLabel = docKey === 'technicalBid' ? 'Technical Bid' 
            : docKey === 'clinicalDossier' ? 'Clinical Trial Dossier'
            : docKey === 'ucpmpCertificate' ? 'UCPMP Compliance Certificate' : 'Price Bid';
          
          onAddAuditEntry(
            'Tender',
            updatedDocs[docKey] ? 'Tender Document Verified' : 'Tender Document Revoked',
            currentRole,
            currentUser?.name || 'Authorized User',
            `${docLabel} ${updatedDocs[docKey] ? 'verified and marked ready' : 'unmarked'} for ${t.id} (${t.institution}).`
          );
        }
        return { ...t, documents: updatedDocs };
      }
      return t;
    }));
  };

  // Advance / Change Formulary Stage
  const handleFormularyStageChange = (newStageId) => {
    if (!selectedTender) return;

    setTenders(prev => prev.map(t => {
      if (t.id === selectedTender.id) {
        const prevStageName = FORMULARY_STAGES.find(s => s.id === t.formularyStage)?.title;
        const newStageName = FORMULARY_STAGES.find(s => s.id === newStageId)?.title;

        if (onAddAuditEntry) {
          onAddAuditEntry(
            'Formulary',
            'Formulary Stage Advanced',
            currentRole,
            currentUser?.name || 'Authorized User',
            `Hospital formulary cycle updated from "${prevStageName}" to "${newStageName}" for ${t.institution} (${t.id}).`
          );
        }
        return { ...t, formularyStage: newStageId };
      }
      return t;
    }));
  };

  // Update Stakeholder Status
  const handleStakeholderStatusChange = (stakeholderKey, newStatus) => {
    if (!selectedTender) return;

    setTenders(prev => prev.map(t => {
      if (t.id === selectedTender.id) {
        const currentStakeholder = t.stakeholders[stakeholderKey];
        const updatedStakeholders = {
          ...t.stakeholders,
          [stakeholderKey]: {
            ...currentStakeholder,
            status: newStatus,
            lastUpdated: new Date().toISOString(),
            updatedBy: currentUser?.name || 'Authorized User'
          }
        };

        if (onAddAuditEntry) {
          onAddAuditEntry(
            'Formulary',
            'Buying Committee Status Updated',
            currentRole,
            currentUser?.name || 'Authorized User',
            `${currentStakeholder.title} (${currentStakeholder.name}) status changed to "${newStatus}" for ${t.institution}.`
          );
        }

        return { ...t, stakeholders: updatedStakeholders };
      }
      return t;
    }));
  };

  // Save Stakeholder Note
  const handleSaveStakeholderNote = (stakeholderKey) => {
    if (!selectedTender) return;

    setTenders(prev => prev.map(t => {
      if (t.id === selectedTender.id) {
        const currentStakeholder = t.stakeholders[stakeholderKey];
        const updatedStakeholders = {
          ...t.stakeholders,
          [stakeholderKey]: {
            ...currentStakeholder,
            notes: tempNote,
            lastUpdated: new Date().toISOString(),
            updatedBy: currentUser?.name || 'Authorized User'
          }
        };

        if (onAddAuditEntry) {
          onAddAuditEntry(
            'Formulary',
            'Committee Note Appended',
            currentRole,
            currentUser?.name || 'Authorized User',
            `Updated briefing notes for ${currentStakeholder.title} (${currentStakeholder.name}) at ${t.institution}: "${tempNote.slice(0, 80)}..."`
          );
        }

        return { ...t, stakeholders: updatedStakeholders };
      }
      return t;
    }));

    setEditingStakeholderKey(null);
    setTempNote('');
  };

  // Mark Tender Submitted
  const handleMarkSubmitted = (tenderId) => {
    setTenders(prev => prev.map(t => {
      if (t.id === tenderId) {
        if (onAddAuditEntry) {
          onAddAuditEntry(
            'Tender',
            'Formal Tender Submission Filed',
            currentRole,
            currentUser?.name || 'Authorized User',
            `Official tender submission finalized and dispatched for ${t.id} (${t.institution}) value ₹${(t.contractValueLakhs / 100).toFixed(2)} Cr.`
          );
        }
        return {
          ...t,
          isSubmitted: true,
          urgencyLevel: 'submitted',
          deadlineDisplay: 'Submitted & Under Evaluation',
          documents: { technicalBid: true, clinicalDossier: true, ucpmpCertificate: true, priceBid: true }
        };
      }
      return t;
    }));
    alert(`✅ Tender ${tenderId} marked as formally submitted to the institutional tender authority!`);
  };

  // Render Status Badge for Stakeholder
  const renderStakeholderBadge = (status) => {
    switch (status) {
      case 'Approved':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="h-3 w-3 mr-1 text-emerald-600" />
            Approved
          </span>
        );
      case 'Pending Review':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
            <Clock className="h-3 w-3 mr-1 text-amber-600" />
            Pending Review
          </span>
        );
      case 'Objection Raised':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
            <AlertCircle className="h-3 w-3 mr-1 text-rose-600" />
            Objection Raised
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
            <HelpCircle className="h-3 w-3 mr-1 text-slate-400" />
            Not Contacted
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner & High-level KPIs */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
              <ClipboardList className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 tracking-tight">Institutional Tender & Hospital Formulary Tracker</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Track rate contract tenders, countdown deadlines, document filing readiness, and multi-stakeholder buying committee approvals.
              </p>
            </div>
          </div>
        </div>

        {currentRole === 'Sales Rep' && (
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <MapPin className="h-3.5 w-3.5 mr-1 text-blue-500" />
            Bengaluru Territory Filter Applied
          </span>
        )}
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold uppercase tracking-wider">
            <span>Active Tenders</span>
            <FileText className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-2">{tenders.length} RFPs</div>
          <p className="text-xs text-slate-500 mt-0.5">Across major tertiary care hospitals</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold uppercase tracking-wider">
            <span>Tender Pipeline Value</span>
            <DollarSign className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold text-emerald-700 mt-2">₹{totalValueCr} <span className="text-sm font-normal text-slate-500">Cr</span></div>
          <p className="text-xs text-slate-500 mt-0.5">Annualized institutional drug demand</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold uppercase tracking-wider">
            <span>Urgent Deadlines</span>
            <AlertTriangle className="h-4 w-4 text-rose-500" />
          </div>
          <div className="text-2xl font-bold text-rose-600 mt-2">{urgentCount} Pending</div>
          <p className="text-xs text-slate-500 mt-0.5">Filing due within 7 days</p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold uppercase tracking-wider">
            <span>Formulary Approved</span>
            <Award className="h-4 w-4 text-purple-600" />
          </div>
          <div className="text-2xl font-bold text-purple-700 mt-2">{approvedCount} Listed</div>
          <p className="text-xs text-slate-500 mt-0.5">Eligible for automated purchase indents</p>
        </div>
      </div>

      {/* Main Layout: Left Tenders Table (6 Cols), Right Formulary & Stakeholder Workspace (6 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Tender Countdown & Document Checklist (5-6 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Filter Bar */}
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm space-y-2.5">
            <div className="relative">
              <Search className="h-4 w-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search tender by hospital or RFP title..."
                className="w-full text-xs pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex items-center space-x-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-xs px-2 py-1.5 border border-slate-300 rounded-lg bg-white text-slate-700 focus:outline-none flex-1"
              >
                <option value="All">All Deadline Statuses</option>
                <option value="Urgent">Urgent (&lt; 7 Days)</option>
                <option value="In Progress">In Progress</option>
                <option value="Submitted">Submitted / Awarded</option>
              </select>

              <select
                value={therapeuticFilter}
                onChange={(e) => setTherapeuticFilter(e.target.value)}
                className="text-xs px-2 py-1.5 border border-slate-300 rounded-lg bg-white text-slate-700 focus:outline-none flex-1"
              >
                <option value="All">All Therapeutic</option>
                <option value="Oncology">Oncology</option>
                <option value="Cardiology">Cardiology</option>
                <option value="Diagnostics">Diagnostics</option>
                <option value="Nephrology">Nephrology</option>
              </select>
            </div>
          </div>

          {/* Tender Cards List */}
          <div className="space-y-3 max-h-[720px] overflow-y-auto pr-1">
            {filteredTenders.length === 0 ? (
              <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-xs text-slate-400">
                No institutional tenders match your active filters.
              </div>
            ) : (
              filteredTenders.map((tender) => {
                const isSelected = selectedTender?.id === tender.id;
                
                // Document checklist calculation
                const readyDocsCount = Object.values(tender.documents).filter(Boolean).length;
                const readinessPct = (readyDocsCount / 4) * 100;

                return (
                  <div
                    key={tender.id}
                    onClick={() => setSelectedTenderId(tender.id)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-emerald-50/50 border-emerald-500 shadow-sm ring-1 ring-emerald-500'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-xs'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 pr-2">
                        <div className="flex items-center space-x-1.5">
                          <span className="font-mono text-[10px] text-slate-400 font-semibold">{tender.id}</span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded font-medium bg-slate-100 text-slate-600">
                            {tender.territory}
                          </span>
                        </div>
                        <h4 className="font-bold text-xs text-slate-900 mt-1 line-clamp-1">{tender.institution}</h4>
                        <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">{tender.title}</p>
                      </div>

                      <div className="text-right flex-shrink-0">
                        <div className="text-xs font-bold text-slate-900">
                          ₹{(tender.contractValueLakhs / 100).toFixed(2)} Cr
                        </div>
                        <span className="text-[10px] text-slate-400 font-medium">Est. Value</span>
                      </div>
                    </div>

                    {/* Deadline Urgency Badge */}
                    <div className="mt-3 flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-1.5">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        <span className="text-[11px] text-slate-600 font-medium">Deadline:</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        tender.urgencyLevel === 'urgent'
                          ? 'bg-rose-100 text-rose-800 border border-rose-200 animate-pulse'
                          : tender.urgencyLevel === 'submitted'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                            : 'bg-amber-100 text-amber-800 border border-amber-200'
                      }`}>
                        {tender.deadlineDisplay}
                      </span>
                    </div>

                    {/* Document Readiness Checklist */}
                    <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500 font-semibold uppercase text-[10px]">Document Readiness:</span>
                        <span className="font-bold text-slate-800 text-[10px]">
                          {readyDocsCount}/4 Verified ({readinessPct}%)
                        </span>
                      </div>

                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            readinessPct === 100 ? 'bg-emerald-500' : readinessPct >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                          }`}
                          style={{ width: `${readinessPct}%` }}
                        />
                      </div>

                      {/* Interactive Document Checkboxes */}
                      <div className="grid grid-cols-2 gap-1.5 pt-1 text-[10px]">
                        <label 
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center space-x-1.5 text-slate-700 cursor-pointer hover:text-slate-900"
                        >
                          <input
                            type="checkbox"
                            checked={tender.documents.technicalBid}
                            onChange={() => handleToggleDocument(tender.id, 'technicalBid')}
                            className="rounded text-emerald-600 focus:ring-emerald-500 h-3 w-3"
                          />
                          <span>Technical Bid</span>
                        </label>

                        <label 
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center space-x-1.5 text-slate-700 cursor-pointer hover:text-slate-900"
                        >
                          <input
                            type="checkbox"
                            checked={tender.documents.clinicalDossier}
                            onChange={() => handleToggleDocument(tender.id, 'clinicalDossier')}
                            className="rounded text-emerald-600 focus:ring-emerald-500 h-3 w-3"
                          />
                          <span>Clinical Dossier</span>
                        </label>

                        <label 
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center space-x-1.5 text-slate-700 cursor-pointer hover:text-slate-900"
                        >
                          <input
                            type="checkbox"
                            checked={tender.documents.ucpmpCertificate}
                            onChange={() => handleToggleDocument(tender.id, 'ucpmpCertificate')}
                            className="rounded text-emerald-600 focus:ring-emerald-500 h-3 w-3"
                          />
                          <span>UCPMP Certificate</span>
                        </label>

                        <label 
                          onClick={(e) => e.stopPropagation()}
                          className="flex items-center space-x-1.5 text-slate-700 cursor-pointer hover:text-slate-900"
                        >
                          <input
                            type="checkbox"
                            checked={tender.documents.priceBid}
                            onChange={() => handleToggleDocument(tender.id, 'priceBid')}
                            className="rounded text-emerald-600 focus:ring-emerald-500 h-3 w-3"
                          />
                          <span>Price Bid</span>
                        </label>
                      </div>

                      {/* Action Bar */}
                      <div className="flex items-center justify-between pt-2">
                        <span className="text-[10px] text-slate-400">
                          Stage {tender.formularyStage}/4: {FORMULARY_STAGES.find(s => s.id === tender.formularyStage)?.title}
                        </span>

                        {!tender.isSubmitted && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleMarkSubmitted(tender.id);
                            }}
                            disabled={readyDocsCount < 3}
                            className="inline-flex items-center px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px] font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                            title={readyDocsCount < 3 ? 'Verify at least 3 documents before submission' : 'Submit Bid'}
                          >
                            <Send className="h-2.5 w-2.5 mr-1" />
                            Submit Tender
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Formulary Approval Stepper & Buying Committee Matrix (7 Cols) */}
        <div className="lg:col-span-7 space-y-5">
          {selectedTender ? (
            <div className="space-y-5">

              {/* Account Context Banner */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-xs font-bold text-slate-400">{selectedTender.id}</span>
                      <span className="text-xs px-2 py-0.5 rounded font-bold bg-emerald-100 text-emerald-800">
                        {selectedTender.therapeuticArea} • {selectedTender.territory}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mt-1">{selectedTender.institution}</h3>
                    <p className="text-xs text-slate-600 mt-0.5">{selectedTender.title}</p>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <span className="text-xs text-slate-400 block font-medium">Estimated Rate Contract</span>
                    <span className="text-base font-black text-slate-900">
                      ₹{(selectedTender.contractValueLakhs / 100).toFixed(2)} Crores
                    </span>
                  </div>
                </div>
              </div>

              {/* 1. HOSPITAL FORMULARY APPROVAL CYCLE TRACKER (Visual 4-Stage Stepper) */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-1.5">
                      <Layers className="h-4 w-4 text-emerald-600" />
                      <span>Hospital Formulary Approval Cycle (4-Stage Stepper)</span>
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Progressive institutional formulary listing through clinical review, P&T clearance, and contract award.
                    </p>
                  </div>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Stage {selectedTender.formularyStage} of 4
                  </span>
                </div>

                {/* Stepper Graphic */}
                <div className="py-2">
                  <div className="grid grid-cols-4 gap-2 relative">
                    {FORMULARY_STAGES.map((stage, idx) => {
                      const isCompleted = selectedTender.formularyStage > stage.id;
                      const isCurrent = selectedTender.formularyStage === stage.id;
                      
                      return (
                        <div
                          key={stage.id}
                          onClick={() => handleFormularyStageChange(stage.id)}
                          className={`p-3 rounded-xl border text-center cursor-pointer transition-all relative ${
                            isCurrent
                              ? 'bg-emerald-50/70 border-emerald-500 ring-2 ring-emerald-400 shadow-xs'
                              : isCompleted
                                ? 'bg-slate-50 border-emerald-300 text-slate-800'
                                : 'bg-white border-slate-200 text-slate-400 hover:border-slate-300'
                          }`}
                        >
                          {/* Step Number or Check */}
                          <div className={`h-6 w-6 rounded-full mx-auto flex items-center justify-center text-xs font-bold mb-1.5 ${
                            isCompleted
                              ? 'bg-emerald-600 text-white'
                              : isCurrent
                                ? 'bg-emerald-600 text-white animate-pulse'
                                : 'bg-slate-200 text-slate-600'
                          }`}>
                            {isCompleted ? <Check className="h-3.5 w-3.5" /> : stage.id}
                          </div>

                          <div className={`text-xs font-bold ${isCurrent ? 'text-emerald-950' : 'text-slate-800'}`}>
                            {stage.title}
                          </div>
                          <p className="text-[10px] text-slate-500 mt-1 line-clamp-2 leading-tight">
                            {stage.description}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Stage Navigation Action Buttons */}
                <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-xs">
                  <button
                    onClick={() => handleFormularyStageChange(Math.max(1, selectedTender.formularyStage - 1))}
                    disabled={selectedTender.formularyStage === 1}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold disabled:opacity-40"
                  >
                    ← Previous Stage
                  </button>

                  <span className="text-[11px] text-slate-500 font-medium">
                    Current: <strong>{FORMULARY_STAGES.find(s => s.id === selectedTender.formularyStage)?.title}</strong>
                  </span>

                  <button
                    onClick={() => handleFormularyStageChange(Math.min(4, selectedTender.formularyStage + 1))}
                    disabled={selectedTender.formularyStage === 4}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 font-semibold shadow-xs disabled:opacity-40"
                  >
                    Advance Formulary Stage →
                  </button>
                </div>
              </div>

              {/* 2. MULTI-STAKEHOLDER BUYING COMMITTEE MATRIX (4 Cards) */}
              <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-1.5">
                      <Users className="h-4 w-4 text-emerald-600" />
                      <span>Multi-Stakeholder Buying Committee Matrix</span>
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Live alignment status and meeting feedback across key hospital decision makers.
                    </p>
                  </div>
                  <span className="text-xs text-slate-400 font-mono">4 Core Roles</span>
                </div>

                {/* 4 Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {Object.entries(selectedTender.stakeholders).map(([key, stakeholder]) => {
                    const isEditing = editingStakeholderKey === key;

                    return (
                      <div 
                        key={key}
                        className="p-3.5 bg-slate-50/70 rounded-xl border border-slate-200 hover:border-slate-300 transition-all flex flex-col justify-between space-y-2.5"
                      >
                        {/* Header: Title, Name, Badge */}
                        <div>
                          <div className="flex items-start justify-between">
                            <div>
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                                {stakeholder.title}
                              </span>
                              <strong className="text-xs font-bold text-slate-900 block mt-0.5">
                                {stakeholder.name}
                              </strong>
                              <span className="text-[10px] text-slate-500">{stakeholder.department}</span>
                            </div>
                            {renderStakeholderBadge(stakeholder.status)}
                          </div>

                          {/* Interactive Status Selector */}
                          <div className="mt-2.5 flex items-center space-x-1.5 text-xs">
                            <span className="text-[10px] text-slate-500 font-semibold">Status:</span>
                            <select
                              value={stakeholder.status}
                              onChange={(e) => handleStakeholderStatusChange(key, e.target.value)}
                              className="text-[11px] font-semibold px-2 py-0.5 border border-slate-300 rounded bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer flex-1"
                            >
                              <option value="Approved">Approved</option>
                              <option value="Pending Review">Pending Review</option>
                              <option value="Objection Raised">Objection Raised</option>
                              <option value="Not Contacted">Not Contacted</option>
                            </select>
                          </div>
                        </div>

                        {/* Stakeholder Clinical / Administrative Notes */}
                        <div className="bg-white p-2.5 rounded-lg border border-slate-200/80 text-[11px]">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] font-semibold text-slate-400 uppercase">Assessment Notes:</span>
                            {!isEditing && (
                              <button
                                onClick={() => {
                                  setEditingStakeholderKey(key);
                                  setTempNote(stakeholder.notes);
                                }}
                                className="text-[10px] text-emerald-600 hover:text-emerald-800 font-semibold flex items-center space-x-0.5"
                              >
                                <Edit3 className="h-2.5 w-2.5" />
                                <span>Edit</span>
                              </button>
                            )}
                          </div>

                          {isEditing ? (
                            <div className="space-y-1.5">
                              <textarea
                                rows={2}
                                value={tempNote}
                                onChange={(e) => setTempNote(e.target.value)}
                                className="w-full text-xs p-1.5 border border-emerald-400 rounded focus:outline-none"
                              />
                              <div className="flex justify-end space-x-1.5">
                                <button
                                  onClick={() => setEditingStakeholderKey(null)}
                                  className="px-2 py-0.5 text-[10px] border rounded text-slate-600 hover:bg-slate-50"
                                >
                                  Cancel
                                </button>
                                <button
                                  onClick={() => handleSaveStakeholderNote(key)}
                                  className="px-2 py-0.5 text-[10px] bg-emerald-600 text-white rounded font-semibold hover:bg-emerald-700 flex items-center space-x-0.5"
                                >
                                  <Save className="h-2.5 w-2.5" />
                                  <span>Save Note</span>
                                </button>
                              </div>
                            </div>
                          ) : (
                            <p className="text-slate-700 italic leading-relaxed">
                              "{stakeholder.notes}"
                            </p>
                          )}

                          <div className="mt-1.5 pt-1 border-t border-slate-100 flex items-center justify-between text-[9px] text-slate-400">
                            <span>By: <strong>{stakeholder.updatedBy}</strong></span>
                            <span>{new Date(stakeholder.lastUpdated).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Compliance Logging Footer */}
                <div className="p-2.5 bg-emerald-50/50 rounded-lg border border-emerald-100 flex items-center justify-between text-[11px] text-emerald-900">
                  <div className="flex items-center space-x-1.5">
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    <span>Every committee status change is immutably logged into the UCPMP Compliance Audit Trail.</span>
                  </div>
                  <span className="font-mono text-[10px] text-emerald-700">Audit Ready</span>
                </div>
              </div>

            </div>
          ) : (
            <div className="bg-white p-12 rounded-xl border border-slate-200 text-center text-slate-400 text-xs">
              Select an institutional tender on the left to inspect formulary approval cycle and buying committee matrix.
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
