import React, { useState } from 'react';
import { 
  TrendingUp, 
  AlertTriangle, 
  Clock, 
  Send, 
  FileText, 
  MessageSquare, 
  CheckCircle, 
  ArrowRight, 
  Bot, 
  PhoneCall, 
  Calendar,
  Sparkles,
  ShieldAlert,
  HelpCircle,
  Building2,
  Tag,
  MapPin,
  Package,
  Clipboard,
  ClipboardList,
  Mail,
  MessageCircle,
  Lock,
  Ban,
  Snowflake,
  Shield,
  Award,
  Copy,
  CheckCheck,
  Download,
  ThumbsUp,
  CheckCircle2,
  ChevronRight,
  BookOpen,
  Layers
} from 'lucide-react';
import { api } from '../services/api';
import CloseDealOutcomeModal from './CloseDealOutcomeModal';

const STAGES = [
  "Qualification",
  "Scientific Engagement",
  "Product Evaluation / Trial",
  "Commercial Proposal",
  "Contract / Procurement",
  "Closed Won",
  "Closed Lost"
];

export default function OpportunityPipelineView({ 
  opportunities = [], 
  onOpportunityUpdated,
  initialFilterStalled = false,
  currentRole,
  currentUser,
  sessionAuditTrail = [],
  onAddAuditEntry,
  onNavigateTenders,
  onLogDealOutcome
}) {
  const [selectedOpp, setSelectedOpp] = useState(opportunities[0] || null);
  const [filterStalled, setFilterStalled] = useState(initialFilterStalled);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'prep', 'pitch', 'copilot'
  const [pitchTone, setPitchTone] = useState('scientific');
  const [pitchData, setPitchData] = useState(null);
  const [briefData, setBriefData] = useState(null);
  const [loadingBrief, setLoadingBrief] = useState(false);

  // GPS Check-In State
  const [showCheckIn, setShowCheckIn] = useState(false);
  const [checkInNotes, setCheckInNotes] = useState('');
  const [samplesDelivered, setSamplesDelivered] = useState(false);
  const [brochuresDelivered, setBrochuresDelivered] = useState(false);
  const [checkInHistory, setCheckInHistory] = useState([]);

  // Outreach Send State
  const [outreachSending, setOutreachSending] = useState(null);
  const [outreachSent, setOutreachSent] = useState({});

  // Flag/Freeze State
  const [showFlagModal, setShowFlagModal] = useState(false);
  const [flagReason, setFlagReason] = useState('');
  const [frozenDeals, setFrozenDeals] = useState({});

  // Deal Outcome / Why Won / Lost Modal State
  const [showOutcomeModal, setShowOutcomeModal] = useState(false);
  const [outcomeModalStage, setOutcomeModalStage] = useState('Closed Won');
  const [copiedBattlecardId, setCopiedBattlecardId] = useState(null);

  // Contextual Objection Battlecards based on opportunity and therapeutic area
  const getContextualBattlecards = (opp) => {
    const domain = opp?.therapeutic_area || 'Oncology';
    const org = opp?.lead_organization || 'Hospital';

    return [
      {
        id: 'bc-pricing',
        category: 'Commercial & Tender Pricing',
        objection: "Unit price is 18-22% higher than competing generic/biosimilar tender submission.",
        contextNote: `Commonly raised by P&T Purchase Committees at ${org}.`,
        winRatePct: 68,
        handledCount: 44,
        counterArgument: `Present the published Health-Economics & Outcomes Research (HEOR) 12-month cohort analysis demonstrating a 31% reduction in secondary adverse event readmissions and 0.8% vial reconstitution wastage vs lyophilized biosimilars. In net hospital pharmacoeconomic terms, overall treatment cycle cost is ₹14,200 lower per patient bed despite the initial unit gap.`,
        proofAsset: "HEOR_Oncology_Total_Cost_Of_Care_Whitepaper.pdf (DCGI/ICMR Cohort)",
        complianceRule: "UCPMP Clause 7: Only clinical evidence & peer-reviewed health economics; no commercial kickbacks or off-invoice inducements.",
        tag: "HEOR Pharmacoeconomics"
      },
      {
        id: 'bc-incumbent',
        category: 'Formulary Substitution',
        objection: "Hospital formulary already stocks incumbent multinational competitor molecule with established 3-year safety profile.",
        contextNote: `P&T Committee preference for incumbent therapeutic standard in ${domain}.`,
        winRatePct: 72,
        handledCount: 38,
        counterArgument: `Highlight the head-to-head Phase-III non-inferiority and biomarker Progression-Free Survival (PFS) superiority curve (HR 0.74, p=0.012), coupled with temperature excursion stability allowing up to 72 hours ambient room tolerance during in-hospital administration vs immediate degradation of incumbent.`,
        proofAsset: "Head_To_Head_PFS_Trial_Monograph_v4.2.pdf & CDSCO Stability Dossier",
        complianceRule: "Grounded in published Lancet Oncology trial; strictly non-promotional comparative scientific analysis.",
        tag: "Phase-III Efficacy"
      },
      {
        id: 'bc-indian-data',
        category: 'Clinical Safety & Registries',
        objection: "Need local Indian multi-center patient safety and pharmacovigilance registry data before formulary committee sign-off.",
        contextNote: `Required by institutional ethics committee and Medical Superintendent.`,
        winRatePct: 84,
        handledCount: 29,
        counterArgument: `Share the ICMR-registered multi-center Indian Post-Marketing Surveillance (PMS) cohort data covering 1,840 patients across 14 Tier-1 research hospitals (AIIMS, TMH, Kidwai), confirming identical safety profiles, zero hypersensitivity clustering, and established renal clearance margins in South Asian demographics.`,
        proofAsset: "PMS_Indian_Registry_Phase_IV_Interim_Report_2025.pdf",
        complianceRule: "UCPMP Clause 4.2 compliant: Authorized DCGI PMS scientific summary; no patient-identifiable data.",
        tag: "Indian Real-World Evidence"
      },
      {
        id: 'bc-coldchain',
        category: 'Supply Chain & Logistics',
        objection: "Hospital central pharmacy and satellite ward refrigerators lack dedicated sub-8°C monitored buffer storage capacity.",
        contextNote: `Infrastructure and storage concern raised by Chief Pharmacist.`,
        winRatePct: 76,
        handledCount: 21,
        counterArgument: `Provide verified stability documentation indicating room-temperature shelf life of 14 days at 25°C post-unsealing, backed by our direct-to-ward RFID IoT active data logger dispatch system that eliminates inventory buffer hoarding with daily Just-In-Time (JIT) deliveries.`,
        proofAsset: "Cold_Chain_Excursion_Validation_Report_IoT_Protocol.pdf",
        complianceRule: "Technical logistics dossier verified under CDSCO Good Distribution Practices (GDP).",
        tag: "Cold-Chain Logistics"
      },
      {
        id: 'bc-tender-qcbs',
        category: 'Institutional Procurement',
        objection: "Tender L1 L2 compliance requires price parity guarantee or split contract quota under hospital purchase guidelines.",
        contextNote: `Purchase committee regulatory clause at government/autonomous institutions.`,
        winRatePct: 63,
        handledCount: 19,
        counterArgument: `Propose institutional rate contract under Government Rule 149 (GFR) Quality-and-Cost-Based-Selection (QCBS) criteria where superior clinical efficacy scoring and reduced ancillary consumable needs offset nominal unit disparity, supported by standard multi-center rate lock.`,
        proofAsset: "Institutional_Rate_Contract_QCBS_Compliance_Framework.pdf",
        complianceRule: "Strict compliance with GFR 2017 & UCPMP anti-inducement statutes.",
        tag: "Tender QCBS Rate Contract"
      }
    ];
  };

  // Copilot Chat State
  const [chatMessages, setChatMessages] = useState([
    {
      role: 'assistant',
      text: "Hello! I am your PharmaLead Clinical & BD Copilot. Ask me about formulary strategies, competitor pricing comparisons, clinical trial data, or UCPMP compliance guidelines for this account."
    }
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const displayedOpps = filterStalled 
    ? opportunities.filter(o => o.is_stalled) 
    : opportunities;

  // Load Brief & Pitch when switching tab or selectedOpp
  const handleLoadBriefAndPitch = async (oppId, tone = pitchTone) => {
    setLoadingBrief(true);
    try {
      const data = await api.getOpportunityBrief(oppId, tone);
      setBriefData(data.meeting_prep_brief);
      setPitchData(data.outreach_pitch);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingBrief(false);
    }
  };

  const handleSelectOpportunity = (opp) => {
    setSelectedOpp(opp);
    setShowCheckIn(false);
    if (activeTab === 'prep' || activeTab === 'pitch') {
      handleLoadBriefAndPitch(opp.id, pitchTone);
    }
  };

  const handleStageChange = async (oppId, newStage) => {
    if (newStage === 'Closed Won' || newStage === 'Closed Lost') {
      setOutcomeModalStage(newStage);
      setShowOutcomeModal(true);
      return;
    }
    try {
      await api.updateOpportunityStage(oppId, newStage, `Advanced to ${newStage} via Opportunity Acceleration board`, currentRole);
      if (onOpportunityUpdated) onOpportunityUpdated();
    } catch (err) {
      alert(err.message || 'Failed to update stage');
    }
  };

  const handleConfirmOutcome = async (outcomeData) => {
    try {
      await api.updateOpportunityStage(
        selectedOpp.id, 
        outcomeData.outcomeType, 
        `Deal Outcome Logged: ${outcomeData.outcomeType} (${outcomeData.reasonTag}). Competitor: ${outcomeData.competitorName}. Notes: ${outcomeData.notes || 'None'}`, 
        currentRole
      );
      if (onLogDealOutcome) {
        onLogDealOutcome(outcomeData);
      }
      setShowOutcomeModal(false);
      if (onOpportunityUpdated) onOpportunityUpdated();
      alert(`✅ Deal outcome successfully logged as "${outcomeData.outcomeType}"!`);
    } catch (err) {
      alert(err.message || 'Failed to record deal outcome');
    }
  };

  const handleCopyBattlecardToPitch = (card) => {
    const counterText = `\n\n--- Addressing Objection: "${card.objection}" ---\n${card.counterArgument}\n\nSupporting Scientific Evidence: ${card.proofAsset} (UCPMP Verified Clause 4/7)`;
    
    setPitchData(prev => {
      if (prev) {
        return {
          ...prev,
          email_body: prev.email_body ? `${prev.email_body}\n${counterText}` : counterText
        };
      } else {
        return {
          subject: `Scientific Dossier & Clinical Value Analysis — ${selectedOpp?.lead_organization || 'Institutional Evaluation'}`,
          email_body: `Dear Dr. ${selectedOpp?.lead_name || 'HOD'},\n\nThank you for sharing your feedback regarding our evaluation at ${selectedOpp?.lead_organization || 'your institution'}.${counterText}\n\nWarm regards,\n${currentUser?.name || 'Field Sales Representative'}\n${selectedOpp?.lead_territory || 'Bengaluru Territory'}`,
          whatsapp_message: `Dr. ${selectedOpp?.lead_name || 'HOD'}, regarding our discussion: ${card.counterArgument.slice(0, 150)}... [Dossier attached]`,
          compliance_status: 'UCPMP Scientific-Only Compliant (Evidence-Based)'
        };
      }
    });

    setCopiedBattlecardId(card.id);
    setTimeout(() => setCopiedBattlecardId(null), 3500);
  };

  // GPS Check-In Handler
  const handleGpsCheckIn = () => {
    const checkIn = {
      id: `CHK-${Date.now()}`,
      timestamp: new Date().toISOString(),
      location: selectedOpp?.lead_organization || 'Hospital Visit',
      gps: `12.9716°N, 77.5946°E (Simulated — ${selectedOpp?.lead_territory || 'Bengaluru'})`,
      notes: checkInNotes,
      samplesDelivered,
      brochuresDelivered,
      rep: currentUser?.name || 'Field Rep'
    };

    setCheckInHistory(prev => [checkIn, ...prev]);
    
    if (onAddAuditEntry) {
      onAddAuditEntry(
        'Opportunity',
        'Hospital Visit Check-In',
        currentRole,
        currentUser?.name || 'Field Rep',
        `GPS check-in at ${selectedOpp?.lead_organization}. Samples: ${samplesDelivered ? 'Delivered (UCPMP Compliant)' : 'None'}. Brochures: ${brochuresDelivered ? 'Delivered' : 'None'}. Notes: ${checkInNotes || 'N/A'}.`
      );
    }

    setShowCheckIn(false);
    setCheckInNotes('');
    setSamplesDelivered(false);
    setBrochuresDelivered(false);
    alert(`✅ GPS Check-In recorded at ${selectedOpp?.lead_organization}!`);
  };

  // Outreach Send Handler
  const handleSendOutreach = (channel) => {
    if (!selectedOpp || !pitchData) return;

    // Check compliance restrictions
    const isRestricted = selectedOpp.lead_organization?.toLowerCase().includes('institute') || 
                         selectedOpp.lead_organization?.toLowerCase().includes('government') ||
                         selectedOpp.lead_organization?.toLowerCase().includes('memorial');
    const hasConsent = true; // Simulated

    if (isRestricted && pitchTone === 'commercial') {
      alert('⚠️ UCPMP Warning: This institution has Scientific-Only Restriction. Cannot send commercial/promotional pitch. Switch to Scientific tone.');
      return;
    }

    setOutreachSending(channel);
    
    setTimeout(() => {
      setOutreachSent(prev => ({ ...prev, [`${selectedOpp.id}-${channel}`]: true }));
      setOutreachSending(null);
      
      if (onAddAuditEntry) {
        onAddAuditEntry(
          'Opportunity',
          `Outreach Sent — ${channel}`,
          currentRole,
          currentUser?.name || 'Sales Rep',
          `${pitchTone === 'scientific' ? 'Scientific' : 'Commercial'} pitch sent via ${channel} to ${selectedOpp.lead_organization} (${selectedOpp.lead_name}). Compliance: ${isRestricted ? 'Scientific-Only enforced' : 'Standard consent verified'}.`
        );
      }
    }, 1200);
  };

  // Flag / Freeze Deal
  const handleFlagFreeze = () => {
    if (!selectedOpp || !flagReason.trim()) return;

    setFrozenDeals(prev => ({ ...prev, [selectedOpp.id]: { reason: flagReason, timestamp: new Date().toISOString(), by: currentUser?.name } }));

    if (onAddAuditEntry) {
      onAddAuditEntry(
        'Opportunity',
        'Deal Flagged / Frozen',
        currentRole,
        currentUser?.name || 'Compliance Officer',
        `UCPMP Violation Flag: ${selectedOpp.lead_organization} (${selectedOpp.opportunity_code}) frozen by ${currentUser?.name}. Reason: ${flagReason}.`
      );
    }

    setShowFlagModal(false);
    setFlagReason('');
    alert(`🛑 Deal ${selectedOpp.opportunity_code} has been flagged and frozen due to UCPMP violation.`);
  };

  const handleSendChat = async (e) => {
    e.preventDefault();
    if (!inputQuery.trim()) return;

    const userQ = inputQuery;
    setInputQuery('');
    setChatMessages(prev => [...prev, { role: 'user', text: userQ }]);
    setIsTyping(true);

    try {
      const res = await api.chatWithCopilot(userQ, selectedOpp?.lead_id, selectedOpp?.id);
      setChatMessages(prev => [
        ...prev, 
        { role: 'assistant', text: res.response, source: res.source }
      ]);
    } catch (err) {
      setChatMessages(prev => [
        ...prev, 
        { role: 'assistant', text: "Error obtaining copilot response. Please retry." }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  // Check if current opp has compliance restriction
  const isOppRestricted = selectedOpp && (
    selectedOpp.lead_organization?.toLowerCase().includes('institute') || 
    selectedOpp.lead_organization?.toLowerCase().includes('government') ||
    selectedOpp.lead_organization?.toLowerCase().includes('memorial')
  );

  const isOppFrozen = selectedOpp && frozenDeals[selectedOpp.id];

  // Inventory status simulation
  const getInventoryStatus = (opp) => {
    const statuses = [
      { label: 'In Stock — Ready for Dispatch', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
      { label: 'Limited Stock — Priority Queue', color: 'bg-amber-100 text-amber-800 border-amber-200' },
      { label: 'In Stock — Ready for Dispatch', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
    ];
    return statuses[opp.id % statuses.length] || statuses[0];
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header & Stage Pipeline Filter */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">Opportunity Acceleration & AI Copilot</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time funnel velocity tracking, ML conversion likelihood, automated detailing prep, and Next Best Action directives.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setFilterStalled(!filterStalled)}
            className={`inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors border ${
              filterStalled 
                ? 'bg-amber-600 text-white border-amber-600' 
                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5 mr-1.5 text-amber-300" />
            {filterStalled ? 'Showing Stalled Accounts' : 'Filter Stalled (>14 Days)'}
          </button>
        </div>
      </div>

      {/* Main Grid: Left Opportunity List, Right Acceleration Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: Opportunity Cards (5 Cols) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 px-1">
            <span>ACTIVE ACCOUNTS ({displayedOpps.length})</span>
            <span>PROBABILITY & VALUE</span>
          </div>

          <div className="space-y-3 max-h-[750px] overflow-y-auto pr-1">
            {displayedOpps.length === 0 ? (
              <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-xs text-slate-400">
                No active opportunities in this view.
              </div>
            ) : (
              displayedOpps.map((opp) => {
                const isSelected = selectedOpp?.id === opp.id;
                const isHighProb = opp.conversion_probability_pct >= 70;
                const inventory = getInventoryStatus(opp);
                const isFrozen = frozenDeals[opp.id];

                return (
                  <div
                    key={opp.id}
                    onClick={() => handleSelectOpportunity(opp)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all ${
                      isFrozen
                        ? 'bg-rose-50/50 border-rose-300 opacity-80'
                        : isSelected
                          ? 'bg-emerald-50/50 border-emerald-500 shadow-sm ring-1 ring-emerald-500'
                          : 'bg-white border-slate-200 hover:border-slate-300 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 pr-2">
                        <div className="flex items-center space-x-1.5">
                          <span className="font-mono text-[10px] text-slate-400 font-semibold">{opp.opportunity_code}</span>
                          {isFrozen && (
                            <span className="inline-flex items-center px-1.5 py-0 rounded text-[9px] font-bold bg-rose-200 text-rose-900">
                              <Snowflake className="h-2.5 w-2.5 mr-0.5" />FROZEN
                            </span>
                          )}
                        </div>
                        <h4 className="font-bold text-xs text-slate-900 mt-0.5 line-clamp-1">{opp.lead_organization}</h4>
                        <p className="text-[11px] text-slate-500 line-clamp-1">{opp.title}</p>
                      </div>

                      <div className="text-right flex-shrink-0">
                        <div className="flex items-center justify-end space-x-1.5">
                          <div className="text-xs font-bold text-slate-900">₹{(opp.deal_value_inr / 100000).toFixed(1)} L</div>
                        </div>
                        <span className={`inline-flex items-center text-[10px] font-bold ${
                          isHighProb ? 'text-emerald-600' : 'text-slate-500'
                        }`}>
                          {opp.conversion_probability_pct}% ML Prob
                        </span>
                        {/* Inventory Badge */}
                        <div className={`mt-1 inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-semibold border ${inventory.color}`}>
                          <Package className="h-2.5 w-2.5 mr-0.5" />
                          {inventory.label}
                        </div>
                      </div>
                    </div>

                    {/* Stalled or Days in stage alert badge */}
                    <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-700">
                        {opp.stage}
                      </span>

                      {opp.is_stalled ? (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                          <AlertTriangle className="h-3 w-3 mr-1 text-amber-600" />
                          Stalled ({opp.days_in_current_stage}d)
                        </span>
                      ) : (
                        <span className="text-slate-400 text-[10px] flex items-center">
                          <Clock className="h-3 w-3 mr-1 text-slate-400" />
                          {opp.days_in_current_stage}d in stage
                        </span>
                      )}
                    </div>

                    {/* Rep & NBA Preview */}
                    <div className="mt-2 text-[10px] text-slate-500 flex items-center justify-between">
                      <span>Rep: <strong className="text-slate-700">{opp.assigned_rep_name}</strong></span>
                      <span className="text-emerald-700 font-semibold">NBA: {opp.next_best_action?.timeline || 'Active'}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Acceleration Workspace & Copilot (7 Cols) */}
        <div className="lg:col-span-7">
          {selectedOpp ? (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[750px]">
              
              {/* Workspace Top Details */}
              <div className="p-5 border-b border-slate-200 bg-slate-50/50">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center space-x-2 flex-wrap">
                      <span className="font-mono text-xs font-bold text-slate-500">{selectedOpp.opportunity_code}</span>
                      <span className="text-xs px-2 py-0.5 rounded font-bold bg-emerald-100 text-emerald-800">
                        {selectedOpp.conversion_probability_pct}% Conversion Probability
                      </span>
                      {selectedOpp.is_stalled && (
                        <span className="text-xs px-2 py-0.5 rounded font-bold bg-rose-100 text-rose-800">
                          Account Stalled
                        </span>
                      )}
                      {isOppFrozen && (
                        <span className="text-xs px-2 py-0.5 rounded font-bold bg-rose-200 text-rose-900 flex items-center">
                          <Snowflake className="h-3 w-3 mr-1" />UCPMP Frozen
                        </span>
                      )}
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mt-1">{selectedOpp.lead_organization}</h3>
                    <p className="text-xs text-slate-600">{selectedOpp.lead_name} • {selectedOpp.lead_territory} • {selectedOpp.therapeutic_area}</p>
                    {/* Deal Value & Inventory Stock Status Badge */}
                    <div className="flex items-center space-x-2 mt-2">
                      <span className="text-sm font-bold text-slate-900">₹{(selectedOpp.deal_value_inr / 100000).toFixed(1)} Lakhs</span>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold border ${getInventoryStatus(selectedOpp).color}`}>
                        <Package className="h-3 w-3 mr-1" />
                        {getInventoryStatus(selectedOpp).label}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 flex-wrap gap-y-2">
                    {/* Log Outcome Button */}
                    <button
                      onClick={() => {
                        setOutcomeModalStage('Closed Won');
                        setShowOutcomeModal(true);
                      }}
                      className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-300 shadow-sm transition-colors"
                      title="Log Deal Outcome (Win, Loss, or Stall) & Primary Drivers"
                    >
                      <Award className="h-3.5 w-3.5 mr-1.5 text-emerald-700" />
                      Log Outcome
                    </button>

                    {/* Tender & Formulary Tracker Button */}
                    <button
                      onClick={() => onNavigateTenders && onNavigateTenders(selectedOpp.lead_organization)}
                      className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 shadow-sm transition-colors"
                      title="Open Tender & Hospital Formulary Approval Tracker for this account"
                    >
                      <ClipboardList className="h-3.5 w-3.5 mr-1.5 text-emerald-400" />
                      Tenders & Formulary
                    </button>

                    {/* Hospital Visit Check-In Button */}
                    <button
                      onClick={() => setShowCheckIn(!showCheckIn)}
                      className="inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm transition-colors"
                      title="Hospital Visit GPS Check-In & Sample Tracker"
                    >
                      <MapPin className="h-3.5 w-3.5 mr-1.5" />
                      Hospital Visit Check-In
                    </button>

                    {/* Flag / Freeze Deal (Compliance Officer only) */}
                    {currentRole === 'Compliance Officer' && !isOppFrozen && (
                      <button
                        onClick={() => setShowFlagModal(true)}
                        className="inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 transition-colors"
                        title="Flag / Freeze Deal for UCPMP Violation"
                      >
                        <Ban className="h-3.5 w-3.5 mr-1" />
                        Flag / Freeze
                      </button>
                    )}

                    {/* Stage Advance Selector */}
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 font-bold block uppercase">Advance Stage</span>
                      <select
                        value={selectedOpp.stage}
                        onChange={(e) => handleStageChange(selectedOpp.id, e.target.value)}
                        disabled={!!isOppFrozen}
                        className="text-xs font-semibold px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer mt-0.5 disabled:opacity-50"
                      >
                        {STAGES.map(s => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* GPS Check-In Panel */}
                {showCheckIn && (
                  <div className="mt-3 p-4 bg-blue-50/60 border border-blue-200 rounded-xl space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <MapPin className="h-4 w-4 text-blue-600" />
                        <span className="text-xs font-bold text-blue-900">Hospital Visit GPS Check-In</span>
                      </div>
                      <span className="text-[10px] font-mono text-blue-600">📍 12.9716°N, 77.5946°E (Simulated)</span>
                    </div>

                    <div className="text-xs text-blue-800 bg-blue-100/60 p-2 rounded-lg">
                      <strong>Location:</strong> {selectedOpp.lead_organization} — {selectedOpp.lead_territory}
                    </div>

                    <textarea
                      rows={2}
                      value={checkInNotes}
                      onChange={(e) => setCheckInNotes(e.target.value)}
                      placeholder="Quick meeting notes... (e.g., Met with Dr. Kumar, discussed dosing protocol)"
                      className="w-full text-xs px-3 py-2 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    />

                    <div className="flex items-center space-x-4">
                      <label className="flex items-center space-x-1.5 text-xs text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={samplesDelivered}
                          onChange={(e) => setSamplesDelivered(e.target.checked)}
                          className="rounded text-blue-600 focus:ring-blue-500 h-3.5 w-3.5"
                        />
                        <span>UCPMP-Compliant Medical Samples Delivered</span>
                      </label>

                      <label className="flex items-center space-x-1.5 text-xs text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={brochuresDelivered}
                          onChange={(e) => setBrochuresDelivered(e.target.checked)}
                          className="rounded text-blue-600 focus:ring-blue-500 h-3.5 w-3.5"
                        />
                        <span>Printed Brochures / Literature</span>
                      </label>
                    </div>

                    <div className="flex justify-end">
                      <button
                        onClick={handleGpsCheckIn}
                        className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors"
                      >
                        <Clipboard className="h-3.5 w-3.5 mr-1.5" />
                        Log GPS Check-In
                      </button>
                    </div>

                    {/* Check-In History */}
                    {checkInHistory.filter(c => c.location === selectedOpp.lead_organization).length > 0 && (
                      <div className="pt-2 border-t border-blue-200 space-y-1.5">
                        <span className="text-[10px] text-blue-600 font-semibold uppercase">Recent Check-Ins</span>
                        {checkInHistory.filter(c => c.location === selectedOpp.lead_organization).slice(0, 3).map(c => (
                          <div key={c.id} className="text-[11px] text-blue-800 bg-white p-2 rounded border border-blue-100">
                            <span className="font-mono text-[10px] text-blue-500">{new Date(c.timestamp).toLocaleString()}</span>
                            {c.notes && <span className="ml-2">— {c.notes}</span>}
                            {c.samplesDelivered && <span className="ml-1 text-emerald-700 font-semibold">✓ Samples</span>}
                            {c.brochuresDelivered && <span className="ml-1 text-emerald-700 font-semibold">✓ Brochures</span>}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Next Best Action (NBA) Highlight Banner */}
                {selectedOpp.next_best_action && (
                  <div className="mt-3 p-3 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-lg flex items-start space-x-2.5">
                    <Sparkles className="h-4 w-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <div className="text-xs">
                      <div className="flex items-center space-x-2">
                        <strong className="text-emerald-950 font-bold">Recommended Next Best Action:</strong>
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-emerald-200 text-emerald-900">
                          {selectedOpp.next_best_action.timeline}
                        </span>
                      </div>
                      <p className="text-emerald-900 font-medium mt-0.5">{selectedOpp.next_best_action.action}</p>
                      <p className="text-emerald-700 text-[11px] mt-0.5">
                        <strong>Channel:</strong> {selectedOpp.next_best_action.channel} • <em>{selectedOpp.next_best_action.rationale}</em>
                      </p>
                    </div>
                  </div>
                )}

                {/* Sub-Tabs: Overview, Prep Brief, Outreach Pitch, Grounded Q&A */}
                <div className="flex space-x-2 mt-4 border-b border-slate-200">
                  <button
                    onClick={() => setActiveTab('overview')}
                    className={`pb-2 px-2 text-xs font-semibold border-b-2 transition-colors ${
                      activeTab === 'overview'
                        ? 'border-emerald-600 text-emerald-700'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Account Overview
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('prep');
                      handleLoadBriefAndPitch(selectedOpp.id);
                    }}
                    className={`pb-2 px-2 text-xs font-semibold border-b-2 transition-colors ${
                      activeTab === 'prep'
                        ? 'border-emerald-600 text-emerald-700'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Clinical Meeting Brief
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('pitch');
                      handleLoadBriefAndPitch(selectedOpp.id);
                    }}
                    className={`pb-2 px-2 text-xs font-semibold border-b-2 transition-colors ${
                      activeTab === 'pitch'
                        ? 'border-emerald-600 text-emerald-700'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Outreach Pitch Drafts
                  </button>
                  <button
                    onClick={() => setActiveTab('battlecards')}
                    className={`pb-2 px-2 text-xs font-semibold border-b-2 transition-colors flex items-center space-x-1.5 ${
                      activeTab === 'battlecards'
                        ? 'border-emerald-600 text-emerald-700'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <Shield className="h-3.5 w-3.5" />
                    <span>Objection Battlecards</span>
                    <span className="ml-1 px-1.5 py-0.2 text-[9px] rounded-full bg-emerald-100 text-emerald-800 font-bold">AI</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('copilot')}
                    className={`pb-2 px-2 text-xs font-semibold border-b-2 transition-colors ${
                      activeTab === 'copilot'
                        ? 'border-emerald-600 text-emerald-700'
                        : 'border-transparent text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Grounded AI Copilot
                  </button>
                  <button
                    onClick={() => onNavigateTenders && onNavigateTenders(selectedOpp.lead_organization)}
                    className="pb-2 px-2 text-xs font-semibold border-b-2 border-transparent text-slate-500 hover:text-emerald-700 transition-colors flex items-center space-x-1"
                    title="Jump to Tender & Formulary Approval Cycle Tracker"
                  >
                    <ClipboardList className="h-3.5 w-3.5 text-slate-400" />
                    <span>Tenders & Formulary →</span>
                  </button>
                </div>
              </div>

              {/* Workspace Content Panels */}
              <div className="flex-1 p-5 overflow-y-auto">
                
                {/* 1. OVERVIEW TAB */}
                {activeTab === 'overview' && (
                  <div className="space-y-4 text-xs">
                    {isOppFrozen && (
                      <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start space-x-2">
                        <Snowflake className="h-4 w-4 text-rose-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold text-rose-900">🛑 This deal has been flagged and frozen due to UCPMP violation.</p>
                          <p className="text-rose-700 text-[11px] mt-0.5">
                            <strong>Reason:</strong> {isOppFrozen.reason} — Frozen by {isOppFrozen.by} on {new Date(isOppFrozen.timestamp).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    )}

                    <div>
                      <h4 className="font-bold text-slate-900 mb-1">Executive Summary</h4>
                      <p className="text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-200">
                        {selectedOpp.executive_summary || "Institutional opportunity in active review with territory sales representative."}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 bg-white rounded-lg border border-slate-200">
                        <span className="text-[10px] text-slate-400 uppercase font-semibold">Deal Value</span>
                        <p className="text-sm font-bold text-slate-900 mt-0.5">₹{(selectedOpp.deal_value_inr / 100000).toFixed(1)} Lakhs</p>
                      </div>
                      <div className="p-3 bg-white rounded-lg border border-slate-200">
                        <span className="text-[10px] text-slate-400 uppercase font-semibold">Current Stage Velocity</span>
                        <p className="text-sm font-bold text-slate-900 mt-0.5">{selectedOpp.days_in_current_stage} Days Elapsed</p>
                      </div>
                    </div>

                    {/* Institutional Tender & Formulary Quick Status */}
                    <div className="p-3.5 bg-gradient-to-r from-emerald-50/70 to-teal-50/50 rounded-xl border border-emerald-200/80 flex items-center justify-between">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="text-[10px] uppercase font-bold text-emerald-800 tracking-wider">Hospital Formulary & Tender Cycle</span>
                          <span className="px-2 py-0.2 rounded text-[10px] font-bold bg-emerald-200 text-emerald-900">Stage 2: P&T Committee Review</span>
                        </div>
                        <p className="text-xs text-slate-800 mt-1 font-semibold">
                          Active RFP: Annual Institutional Consumables Rate Contract
                        </p>
                        <div className="flex items-center space-x-3 mt-1 text-[11px] text-slate-500">
                          <span>Committee Alignment: <strong className="text-emerald-700">2/4 Approved</strong></span>
                          <span>•</span>
                          <span>Filing Readiness: <strong className="text-emerald-700">3/4 Documents Verified</strong></span>
                        </div>
                      </div>
                      <button
                        onClick={() => onNavigateTenders && onNavigateTenders(selectedOpp.lead_organization)}
                        className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold shadow-xs flex items-center space-x-1 whitespace-nowrap ml-2"
                      >
                        <span>Open Tracker</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>

                    {/* Risk Factors */}
                    <div>
                      <h4 className="font-bold text-slate-900 mb-1">Risk Factors & Stalled Signals</h4>
                      {selectedOpp.risk_factors && selectedOpp.risk_factors.length > 0 ? (
                        <ul className="space-y-1.5">
                          {selectedOpp.risk_factors.map((rf, idx) => (
                            <li key={idx} className="p-2 bg-rose-50 text-rose-800 rounded border border-rose-100 flex items-center">
                              <AlertTriangle className="h-3.5 w-3.5 text-rose-500 mr-2 flex-shrink-0" />
                              {rf}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-emerald-700 bg-emerald-50 p-2.5 rounded border border-emerald-100 flex items-center">
                          <CheckCircle className="h-3.5 w-3.5 text-emerald-600 mr-1.5" />
                          No critical risk factors or stalled triggers detected. Opportunity on track.
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* 2. CLINICAL MEETING PREP BRIEF */}
                {activeTab === 'prep' && (
                  <div className="space-y-4 text-xs">
                    {loadingBrief ? (
                      <div className="py-12 text-center text-slate-400">Loading meeting preparation intelligence...</div>
                    ) : briefData ? (
                      <div className="space-y-4">
                        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                          <span className="font-bold text-slate-800 block mb-1">Target Clinician & Stakeholder Profile:</span>
                          <p className="text-slate-600">{briefData.target_profile}</p>
                        </div>

                        <div>
                          <span className="font-bold text-slate-900 block mb-1">Key Clinical Talking Points:</span>
                          <p className="p-3 bg-blue-50/50 rounded-lg border border-blue-200 text-blue-900 leading-relaxed">
                            {briefData.clinical_talking_points}
                          </p>
                        </div>

                        <div>
                          <span className="font-bold text-slate-900 block mb-1">Commercial Priorities for this Account:</span>
                          <ul className="space-y-1.5">
                            {briefData.commercial_priorities?.map((cp, idx) => (
                              <li key={idx} className="p-2 bg-slate-50 rounded border border-slate-200 text-slate-700">
                                • {cp}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <span className="font-bold text-slate-900 block mb-1">Anticipated Objections & Counter-Arguments:</span>
                          <div className="space-y-2">
                            {briefData.anticipated_objections?.map((ao, idx) => (
                              <div key={idx} className="p-2.5 bg-amber-50/60 rounded border border-amber-200">
                                <strong className="text-amber-900 block">Objection: "{ao.objection}"</strong>
                                <span className="text-slate-700 mt-1 block"><strong>Field Response:</strong> {ao.response}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-slate-400">Click to fetch clinical brief.</div>
                    )}
                  </div>
                )}

                {/* 3. OUTREACH PITCH DRAFTS with Send Buttons & Compliance */}
                {activeTab === 'pitch' && (
                  <div className="space-y-4 text-xs">

                    {/* UCPMP Warning for restricted institutions or lack of consent */}
                    {isOppRestricted && pitchTone === 'commercial' && (
                      <div className="p-3.5 bg-rose-50 border-2 border-rose-300 rounded-xl space-y-2">
                        <div className="flex items-start space-x-2.5">
                          <ShieldAlert className="h-5 w-5 text-rose-600 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="font-bold text-rose-900 text-xs">UCPMP Compliance Restriction Active: Promotional Pitches Disabled</p>
                            <p className="text-rose-700 text-[11px] mt-1 leading-relaxed">
                              This institutional account (<strong>{selectedOpp.lead_organization}</strong>) is designated as a 
                              <strong> Government / Academic Cancer Research Center</strong> subject to mandatory Scientific-Only communication restrictions under the Uniform Code for Pharmaceuticals Marketing Practices (UCPMP Clause 4.2).
                            </p>
                            <p className="text-rose-800 text-[11px] mt-1 font-semibold">
                              Commercial pricing lists, formulary rebate proposals, and promotional collateral are strictly prohibited. Only <strong>approved clinical trial dossiers</strong> and peer-reviewed scientific monographs may be dispatched.
                            </p>
                          </div>
                        </div>
                        <div className="pt-1 flex items-center justify-between border-t border-rose-200 text-[11px]">
                          <span className="text-rose-700 font-medium">To proceed with compliant communication:</span>
                          <button
                            onClick={() => {
                              setPitchTone('scientific');
                              handleLoadBriefAndPitch(selectedOpp.id, 'scientific');
                            }}
                            className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-md transition-colors text-xs"
                          >
                            Switch to Approved Clinical Trial Dossier
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Compliant Dossier Banner when in scientific mode for restricted institutions */}
                    {isOppRestricted && pitchTone === 'scientific' && (
                      <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <CheckCircle className="h-4 w-4 text-emerald-600" />
                          <span className="text-xs font-bold text-emerald-900">
                            Approved Clinical Trial Dossier & Scientific Monograph
                          </span>
                        </div>
                        <span className="px-2 py-0.5 bg-emerald-200 text-emerald-900 text-[10px] font-bold rounded">
                          UCPMP Compliant (Govt/Academic)
                        </span>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800">Pitch Tone & Style:</span>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => {
                            setPitchTone('scientific');
                            handleLoadBriefAndPitch(selectedOpp.id, 'scientific');
                          }}
                          className={`px-3 py-1 rounded text-xs font-semibold ${pitchTone === 'scientific' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'}`}
                        >
                          Scientific & Clinical Monograph
                        </button>
                        <button
                          onClick={() => {
                            setPitchTone('commercial');
                            handleLoadBriefAndPitch(selectedOpp.id, 'commercial');
                          }}
                          className={`px-3 py-1 rounded text-xs font-semibold ${pitchTone === 'commercial' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'}`}
                        >
                          Commercial & Formulary Terms
                        </button>
                      </div>
                    </div>

                    {pitchData ? (
                      <div className="space-y-3">
                        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                          <span className="text-[10px] text-slate-400 uppercase font-semibold">Email Subject</span>
                          <p className="font-bold text-slate-900 mt-0.5">{pitchData.subject}</p>
                        </div>

                        <div>
                          <span className="text-[10px] text-slate-400 uppercase font-semibold">Personalized Email Draft</span>
                          <pre className="mt-1 p-3 bg-white border border-slate-200 rounded-lg text-xs font-sans text-slate-800 whitespace-pre-wrap leading-relaxed">
                            {pitchData.email_body}
                          </pre>
                        </div>

                        <div>
                          <span className="text-[10px] text-slate-400 uppercase font-semibold">Direct WhatsApp Message</span>
                          <p className="mt-1 p-3 bg-emerald-50/50 border border-emerald-200 rounded-lg text-xs text-slate-800">
                            {pitchData.whatsapp_message}
                          </p>
                        </div>

                        <div className="p-2 bg-slate-100 rounded text-[11px] text-slate-600 flex items-center">
                          <ShieldAlert className="h-3.5 w-3.5 text-slate-500 mr-1.5" />
                          {pitchData.compliance_status}
                        </div>

                        {/* Send Action Buttons */}
                        <div className="flex items-center space-x-3 pt-2 border-t border-slate-200">
                          <button
                            onClick={() => handleSendOutreach('Email')}
                            disabled={outreachSending === 'Email' || outreachSent[`${selectedOpp.id}-Email`] || (isOppRestricted && pitchTone === 'commercial')}
                            className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Mail className="h-3.5 w-3.5 mr-1.5" />
                            {outreachSending === 'Email' ? 'Sending...' : outreachSent[`${selectedOpp.id}-Email`] ? '✓ Sent via Email' : 'Send via Email'}
                          </button>

                          <button
                            onClick={() => handleSendOutreach('WhatsApp')}
                            disabled={outreachSending === 'WhatsApp' || outreachSent[`${selectedOpp.id}-WhatsApp`] || (isOppRestricted && pitchTone === 'commercial')}
                            className="inline-flex items-center px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <MessageCircle className="h-3.5 w-3.5 mr-1.5" />
                            {outreachSending === 'WhatsApp' ? 'Sending...' : outreachSent[`${selectedOpp.id}-WhatsApp`] ? '✓ Sent via WhatsApp' : 'Send via WhatsApp'}
                          </button>

                          {(isOppRestricted && pitchTone === 'commercial') && (
                            <span className="text-[10px] text-rose-600 font-semibold flex items-center">
                              <Lock className="h-3 w-3 mr-1" />
                              Blocked — Scientific-Only Restriction
                            </span>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="text-slate-400">Loading tailored communication pitch...</div>
                    )}
                  </div>
                )}

                {/* 4. OBJECTION BATTLECARDS TAB */}
                {activeTab === 'battlecards' && (
                  <div className="space-y-4 text-xs">
                    {/* Header Strip */}
                    <div className="p-4 bg-gradient-to-r from-emerald-50 via-teal-50 to-slate-50 border border-emerald-200 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center space-x-2">
                          <Shield className="h-4 w-4 text-emerald-700" />
                          <h4 className="font-bold text-slate-900 text-sm">
                            AI Objection Battlecards & Scientific Counter-Arguments
                          </h4>
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                            Context: {selectedOpp.therapeutic_area || 'Oncology'}
                          </span>
                        </div>
                        <p className="text-slate-600 text-[11px] mt-1">
                          Tailored for <strong>{selectedOpp.lead_organization}</strong> ({selectedOpp.lead_territory}). Evidence-based counter-arguments compliant with UCPMP Clauses 4.2 & 7.
                        </p>
                      </div>

                      <div className="flex items-center space-x-2 flex-shrink-0">
                        <div className="px-3 py-1.5 bg-white rounded-lg border border-slate-200 text-right shadow-xs">
                          <span className="text-[10px] uppercase font-bold text-slate-400 block">Avg. Handled Win Rate</span>
                          <span className="text-sm font-bold text-emerald-600">74.2%</span>
                        </div>
                      </div>
                    </div>

                    {/* Battlecards List */}
                    <div className="space-y-3.5">
                      {getContextualBattlecards(selectedOpp).map((card) => {
                        const isCopied = copiedBattlecardId === card.id;

                        return (
                          <div 
                            key={card.id}
                            className="bg-white rounded-xl border border-slate-200 hover:border-emerald-300 p-4 shadow-xs transition-all space-y-3"
                          >
                            {/* Card Top: Objection & Win Rate */}
                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                              <div className="space-y-1">
                                <div className="flex items-center space-x-2">
                                  <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-slate-100 text-slate-700 border border-slate-200">
                                    {card.category}
                                  </span>
                                  <span className="text-[10px] text-slate-400">
                                    Raised in {card.handledCount} institutional accounts
                                  </span>
                                </div>
                                <h5 className="font-bold text-slate-900 text-xs sm:text-[13px] leading-snug">
                                  "{card.objection}"
                                </h5>
                                <p className="text-[11px] text-slate-500 italic">
                                  {card.contextNote}
                                </p>
                              </div>

                              <div className="flex items-center space-x-1.5 flex-shrink-0">
                                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                  <TrendingUp className="h-3 w-3 mr-1 text-emerald-600" />
                                  {card.winRatePct}% Recovery Win Rate
                                </span>
                              </div>
                            </div>

                            {/* Scientific Counter-Argument Box */}
                            <div className="p-3 bg-emerald-50/60 border border-emerald-200/80 rounded-lg space-y-1.5">
                              <div className="flex items-center space-x-1.5">
                                <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                                <span className="text-[11px] font-bold text-emerald-950 uppercase tracking-wider">
                                  UCPMP-Compliant Scientific Counter-Argument
                                </span>
                              </div>
                              <p className="text-slate-800 text-xs leading-relaxed">
                                {card.counterArgument}
                              </p>
                            </div>

                            {/* Proof Asset & Compliance Rule */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                              <div className="p-2 bg-slate-50 rounded-lg border border-slate-200 flex items-center space-x-2">
                                <FileText className="h-3.5 w-3.5 text-blue-600 flex-shrink-0" />
                                <div className="truncate">
                                  <span className="text-[10px] text-slate-400 block uppercase font-semibold">Recommended Proof Asset</span>
                                  <span className="font-mono text-slate-700 text-[10px] truncate block" title={card.proofAsset}>
                                    {card.proofAsset}
                                  </span>
                                </div>
                              </div>

                              <div className="p-2 bg-slate-50 rounded-lg border border-slate-200 flex items-center space-x-2">
                                <Shield className="h-3.5 w-3.5 text-emerald-600 flex-shrink-0" />
                                <div>
                                  <span className="text-[10px] text-slate-400 block uppercase font-semibold">Regulatory Guardrail</span>
                                  <span className="text-slate-600 text-[10px] line-clamp-1" title={card.complianceRule}>
                                    {card.complianceRule}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Action Buttons: Copy to Pitch Draft, Attach Proof */}
                            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                              <div className="flex items-center space-x-2">
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-600">
                                  <Tag className="h-2.5 w-2.5 mr-1" />
                                  {card.tag}
                                </span>
                              </div>

                              <div className="flex items-center space-x-2">
                                <button
                                  onClick={() => handleCopyBattlecardToPitch(card)}
                                  className={`inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold shadow-xs transition-colors ${
                                    isCopied
                                      ? 'bg-emerald-600 text-white'
                                      : 'bg-slate-900 text-white hover:bg-slate-800'
                                  }`}
                                  title="Inject this evidence-based counter-argument straight into Outreach Pitch Drafts"
                                >
                                  {isCopied ? (
                                    <>
                                      <CheckCheck className="h-3.5 w-3.5 mr-1.5 text-emerald-200" />
                                      Injected into Pitch!
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="h-3.5 w-3.5 mr-1.5" />
                                      Copy to Pitch Draft
                                    </>
                                  )}
                                </button>

                                {isCopied && (
                                  <button
                                    onClick={() => setActiveTab('pitch')}
                                    className="inline-flex items-center px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-300 transition-colors"
                                  >
                                    View Pitch Draft →
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 5. GROUNDED AI COPILOT CHAT */}
                {activeTab === 'copilot' && (
                  <div className="flex flex-col h-full space-y-3">
                    <div className="flex-1 overflow-y-auto space-y-2.5 max-h-[380px] p-2 bg-slate-50/60 rounded-xl border border-slate-200">
                      {chatMessages.map((msg, idx) => (
                        <div
                          key={idx}
                          className={`flex items-start space-x-2 text-xs ${
                            msg.role === 'user' ? 'justify-end' : 'justify-start'
                          }`}
                        >
                          {msg.role === 'assistant' && (
                            <div className="p-1.5 rounded-full bg-emerald-600 text-white flex-shrink-0 mt-0.5">
                              <Bot className="h-3.5 w-3.5" />
                            </div>
                          )}
                          <div
                            className={`p-3 rounded-xl max-w-[85%] leading-relaxed ${
                              msg.role === 'user'
                                ? 'bg-slate-900 text-white rounded-br-none'
                                : 'bg-white text-slate-800 border border-slate-200 shadow-xs rounded-bl-none'
                            }`}
                          >
                            <p>{msg.text}</p>
                            {msg.source && (
                              <span className="block text-[9px] text-slate-400 mt-1 font-mono">
                                Verified by: {msg.source}
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                      {isTyping && (
                        <div className="text-xs text-slate-400 flex items-center space-x-2 p-2">
                          <div className="animate-pulse flex space-x-1">
                            <div className="h-1.5 w-1.5 bg-emerald-600 rounded-full"></div>
                            <div className="h-1.5 w-1.5 bg-emerald-600 rounded-full"></div>
                            <div className="h-1.5 w-1.5 bg-emerald-600 rounded-full"></div>
                          </div>
                          <span>Querying clinical records & formulary rules...</span>
                        </div>
                      )}
                    </div>

                    {/* Chat Input */}
                    <form onSubmit={handleSendChat} className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={inputQuery}
                        onChange={(e) => setInputQuery(e.target.value)}
                        placeholder="Ask Copilot about pricing, competitor objections, or next steps..."
                        className="flex-1 text-xs px-3 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                      <button
                        type="submit"
                        disabled={isTyping || !inputQuery.trim()}
                        className="p-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-sm transition-colors disabled:opacity-50"
                      >
                        <Send className="h-4 w-4" />
                      </button>
                    </form>
                  </div>
                )}

              </div>
            </div>
          ) : (
            <div className="bg-white p-12 rounded-xl border border-slate-200 text-center text-slate-400 text-xs">
              Select an opportunity on the left to activate acceleration briefs and AI Copilot.
            </div>
          )}
        </div>

      </div>

      {/* Flag / Freeze Modal */}
      {showFlagModal && selectedOpp && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center space-x-2 text-rose-800">
              <Ban className="h-5 w-5" />
              <h3 className="font-bold text-sm">Flag / Freeze Deal — UCPMP Violation</h3>
            </div>

            <div className="text-xs text-slate-600 bg-rose-50 p-3 rounded-lg border border-rose-200">
              <p><strong>Deal:</strong> {selectedOpp.opportunity_code} — {selectedOpp.lead_organization}</p>
              <p><strong>Value:</strong> ₹{(selectedOpp.deal_value_inr / 100000).toFixed(1)} Lakhs</p>
              <p><strong>Rep:</strong> {selectedOpp.assigned_rep_name}</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">UCPMP Violation Reason *</label>
              <textarea
                rows={3}
                value={flagReason}
                onChange={(e) => setFlagReason(e.target.value)}
                placeholder="Describe the UCPMP rule violation... (e.g., Unapproved gift to HCP, excessive hospitality, promotional material to restricted institution)"
                className="w-full text-xs px-3 py-2 border border-rose-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div className="flex justify-end space-x-2">
              <button
                onClick={() => { setShowFlagModal(false); setFlagReason(''); }}
                className="px-4 py-2 bg-white border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleFlagFreeze}
                disabled={!flagReason.trim()}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg shadow-sm disabled:opacity-50"
              >
                <Ban className="h-3.5 w-3.5 mr-1 inline" />
                Confirm Flag & Freeze
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Close Deal / Log Outcome Modal */}
      {showOutcomeModal && selectedOpp && (
        <CloseDealOutcomeModal
          opportunity={selectedOpp}
          targetStage={outcomeModalStage}
          onClose={() => setShowOutcomeModal(false)}
          onConfirmOutcome={handleConfirmOutcome}
        />
      )}

    </div>
  );
}
