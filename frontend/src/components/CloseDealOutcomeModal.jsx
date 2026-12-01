import React, { useState } from 'react';
import { 
  X, 
  Award, 
  AlertTriangle, 
  TrendingDown, 
  CheckCircle2, 
  Building2, 
  DollarSign, 
  ShieldCheck, 
  Sparkles,
  Tag
} from 'lucide-react';

const WIN_REASONS = [
  'Superior Phase-III Clinical Efficacy & Biomarker Data',
  'Strong HOD & Clinical Key Opinion Leader (KOL) Advocacy',
  'Faster Cold-Chain JIT Dispatch & Reliable Supply Logistics',
  'Transparent UCPMP Regulatory Compliance & Ethics Endorsement',
  'Favorable Health-Economics & Outcomes-Based Pricing',
  'Preferred Multi-Dose Packaging & Low Drug Wastage'
];

const LOSS_REASONS = [
  'L1 Tender Pricing Gap vs Low-Cost Biosimilar / Generic',
  'Incumbent Competitor Molecule Entrenchment in Hospital Formulary',
  'P&T Committee Review Postponed / Institutional Bureaucracy',
  'Hospital Refrigerator / Cold-Chain Buffer Space Constraints',
  'Demanded Extended Local Indian Multi-Center Registry Data',
  'Institutional Capital / Annual Oncology Budget Exhaustion'
];

const STALL_REASONS = [
  'P&T Formulary Meeting Postponed to Next Quarter',
  'Awaiting HOD Ethics Committee Clinical Protocol Review',
  'Budget Reallocation Due to Hospital Capex Freeze',
  'Dispute Over Distributor Margin & Consignment Credit Days',
  'Pending Technical Bid Clarification on Unit-Dose Vial Specs'
];

export default function CloseDealOutcomeModal({ 
  opportunity, 
  targetStage, // 'Closed Won', 'Closed Lost', or 'Stalled'
  onClose, 
  onConfirmOutcome 
}) {
  if (!opportunity) return null;

  const isWon = targetStage === 'Closed Won';
  const isLost = targetStage === 'Closed Lost';
  const isStalled = targetStage === 'Stalled' || targetStage === 'Product Evaluation / Trial';

  const defaultReasons = isWon ? WIN_REASONS : isLost ? LOSS_REASONS : STALL_REASONS;

  const [selectedReason, setSelectedReason] = useState(defaultReasons[0]);
  const [competitorName, setCompetitorName] = useState('');
  const [outcomeNotes, setOutcomeNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    onConfirmOutcome({
      opportunityId: opportunity.id,
      opportunityCode: opportunity.opportunity_code,
      hospital: opportunity.lead_organization,
      dealValueLakhs: opportunity.deal_value_inr / 100000,
      therapeuticArea: opportunity.therapeutic_area,
      territory: opportunity.lead_territory,
      targetStage: isStalled ? 'Stalled' : targetStage,
      primaryReason: selectedReason,
      competitorWon: competitorName || (isLost ? 'Generic Low-Bidder' : 'None'),
      notes: outcomeNotes || 'Outcome logged with verified primary driver.',
      timestamp: new Date().toISOString()
    });

    setIsSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden my-8">
        
        {/* Modal Header */}
        <div className={`p-5 border-b border-slate-200 flex items-start justify-between ${
          isWon 
            ? 'bg-emerald-50/80 text-emerald-950' 
            : isLost 
              ? 'bg-rose-50/80 text-rose-950' 
              : 'bg-amber-50/80 text-amber-950'
        }`}>
          <div className="flex items-center space-x-2.5">
            <div className={`p-2 rounded-xl text-white shadow-xs ${
              isWon ? 'bg-emerald-600' : isLost ? 'bg-rose-600' : 'bg-amber-600'
            }`}>
              {isWon ? <Award className="h-5 w-5" /> : isLost ? <TrendingDown className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-mono text-xs font-bold text-slate-500">{opportunity.opportunity_code}</span>
                <span className={`px-2 py-0.2 rounded text-[10px] font-bold uppercase tracking-wider ${
                  isWon ? 'bg-emerald-200 text-emerald-900' : isLost ? 'bg-rose-200 text-rose-900' : 'bg-amber-200 text-amber-900'
                }`}>
                  {isWon ? 'Closed Won (Contract Awarded)' : isLost ? 'Closed Lost (Opportunity Slipped)' : 'Flagged as Stalled Account'}
                </span>
              </div>
              <h3 className="text-base font-bold mt-1 text-slate-900">{opportunity.lead_organization}</h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-slate-400 font-semibold uppercase">Account Value</span>
              <p className="font-bold text-slate-900 text-sm">₹{(opportunity.deal_value_inr / 100000).toFixed(1)} Lakhs</p>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-400 font-semibold uppercase">Therapeutic Domain</span>
              <p className="font-semibold text-slate-800">{opportunity.therapeutic_area} • {opportunity.lead_territory}</p>
            </div>
          </div>

          {/* Primary Reason Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-1.5 flex items-center justify-between">
              <span>{isWon ? 'Primary Win Factor *' : isLost ? 'Primary Loss Reason *' : 'Primary Stall Trigger *'}</span>
              <span className="text-[10px] text-slate-400 font-normal">Fed into Win/Loss AI model</span>
            </label>
            <div className="space-y-1.5">
              {defaultReasons.map((reason, idx) => (
                <label 
                  key={idx}
                  className={`flex items-start p-2.5 rounded-xl border cursor-pointer transition-all ${
                    selectedReason === reason
                      ? isWon 
                        ? 'bg-emerald-50 border-emerald-400 ring-1 ring-emerald-300 font-semibold text-emerald-950'
                        : isLost 
                          ? 'bg-rose-50 border-rose-400 ring-1 ring-rose-300 font-semibold text-rose-950'
                          : 'bg-amber-50 border-amber-400 ring-1 ring-amber-300 font-semibold text-amber-950'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="reasonTag"
                    checked={selectedReason === reason}
                    onChange={() => setSelectedReason(reason)}
                    className="mt-0.5 mr-2 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span className="text-[11px] leading-snug">{reason}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Competitor Molecule (if Lost) */}
          {isLost && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Competitor Molecule / Supplier Awarded (Optional)
              </label>
              <input
                type="text"
                value={competitorName}
                onChange={(e) => setCompetitorName(e.target.value)}
                placeholder="e.g. Cipla / Sun Pharma Biosimilar, Low-Bidder L1"
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>
          )}

          {/* Detailed Debrief Note */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Field Debrief & Decision Committee Context
            </label>
            <textarea
              rows={3}
              value={outcomeNotes}
              onChange={(e) => setOutcomeNotes(e.target.value)}
              placeholder="Key takeaways from HOD, Chief Pharmacist, or P&T committee meetings regarding this outcome..."
              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Compliance note */}
          <div className="p-2.5 bg-slate-100 rounded-lg text-[10px] text-slate-600 flex items-center space-x-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-slate-500 flex-shrink-0" />
            <span>This debrief will be logged into the Compliance & Governance audit trail with your timestamp.</span>
          </div>

          {/* Actions */}
          <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className={`px-5 py-2 text-white font-semibold rounded-lg shadow-sm transition-colors flex items-center space-x-1.5 ${
                isWon 
                  ? 'bg-emerald-600 hover:bg-emerald-700' 
                  : isLost 
                    ? 'bg-rose-600 hover:bg-rose-700' 
                    : 'bg-amber-600 hover:bg-amber-700'
              }`}
            >
              {isWon ? <CheckCircle2 className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
              <span>{isWon ? 'Confirm Closed Won' : isLost ? 'Confirm Closed Lost' : 'Confirm Stalled Status'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
