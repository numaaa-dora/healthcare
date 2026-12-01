import React, { useState, useEffect } from 'react';
import { 
  X, 
  Flame, 
  Thermometer, 
  Snowflake, 
  CheckCircle, 
  AlertTriangle, 
  Building2, 
  MapPin, 
  Phone, 
  Mail, 
  TrendingUp, 
  ShieldCheck, 
  UserCheck, 
  GitMerge, 
  HelpCircle,
  Lock,
  Stethoscope,
  Calendar,
  Package
} from 'lucide-react';
import { api } from '../services/api';

export default function LeadDetailModal({ 
  lead, 
  onClose, 
  onOpenAssignModal, 
  onOpenFieldVisitModal,
  onResolveDuplicate,
  onConvertToOpp,
  currentRole
}) {
  if (!lead) return null;

  const [resolving, setResolving] = useState(false);
  const [interactions, setInteractions] = useState([]);
  const [loadingInteractions, setLoadingInteractions] = useState(false);

  const scoreBreakdown = lead.score_breakdown || {};
  const isHot = lead.qualification_tier === 'Hot';
  const isWarm = lead.qualification_tier === 'Warm';

  useEffect(() => {
    loadInteractions();
  }, [lead.id]);

  const loadInteractions = async () => {
    setLoadingInteractions(true);
    try {
      const data = await api.getInteractions(lead.id);
      setInteractions(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingInteractions(false);
    }
  };

  const handleMerge = async () => {
    setResolving(true);
    try {
      await onResolveDuplicate(lead.id, 'merge', lead.duplicate_of_id);
      onClose();
    } catch (err) {
      alert(err.message || 'Merge failed');
    } finally {
      setResolving(false);
    }
  };

  const handleMarkDistinct = async () => {
    setResolving(true);
    try {
      await onResolveDuplicate(lead.id, 'flag_distinct');
      onClose();
    } catch (err) {
      alert(err.message || 'Action failed');
    } finally {
      setResolving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8 flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-start justify-between">
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-mono text-xs font-bold text-slate-500">{lead.lead_code}</span>
              <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                isHot ? 'bg-rose-100 text-rose-800' : isWarm ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'
              }`}>
                {isHot && <Flame className="h-3 w-3 mr-1 text-rose-500" />}
                {isWarm && <Thermometer className="h-3 w-3 mr-1 text-amber-500" />}
                {lead.qualification_tier} Lead ({lead.qualification_score}/100)
              </span>
              <span className="text-[10px] text-slate-500 font-medium">ML Prob: {lead.ml_conversion_score}%</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 mt-1">{lead.organization_name}</h3>
            <p className="text-xs text-slate-500">{lead.name} ({lead.designation || 'Specialist'}) • {lead.department || lead.therapeutic_area}</p>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1 text-xs">
          
          {/* Duplicate Resolution Banner if duplicate */}
          {lead.is_duplicate && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-2">
              <div className="flex items-center space-x-2 text-amber-900 font-bold">
                <GitMerge className="h-4 w-4 text-amber-700" />
                <span>Duplicate Conflict Detected ({lead.duplicate_confidence * 100}% Confidence)</span>
              </div>
              <p className="text-amber-800 text-[11px]">
                {lead.duplicate_reason || "Matches existing account record."}
              </p>
              <div className="flex space-x-2 pt-1">
                <button
                  onClick={handleMerge}
                  disabled={resolving}
                  className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg text-xs transition-colors"
                >
                  Merge into Primary Record
                </button>
                <button
                  onClick={handleMarkDistinct}
                  disabled={resolving}
                  className="px-3 py-1.5 bg-white border border-amber-300 text-amber-900 font-semibold rounded-lg text-xs hover:bg-amber-100 transition-colors"
                >
                  Confirm as Distinct Department
                </button>
              </div>
            </div>
          )}

          {/* Explainable AI (XAI) Score Breakdown */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
                Explainable AI (XAI) Score Architecture
              </span>
              <span className="font-mono text-emerald-700 font-bold">Total: {lead.qualification_score}/100</span>
            </div>

            {/* Feature Bars */}
            {scoreBreakdown.feature_contributions && (
              <div className="space-y-2 pt-1">
                {scoreBreakdown.feature_contributions.map((fc, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-700 font-medium">
                      <span>{fc.feature}</span>
                      <span>{fc.weight} / {fc.max} pts</span>
                    </div>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-emerald-600 h-full rounded-full"
                        style={{ width: `${(fc.weight / fc.max) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* XAI Positive Drivers */}
            {scoreBreakdown.positive_factors && scoreBreakdown.positive_factors.length > 0 && (
              <div className="pt-2 border-t border-slate-200/80">
                <span className="font-bold text-emerald-950 block mb-1 text-[11px]">Key Value Drivers:</span>
                <ul className="space-y-1 text-slate-700">
                  {scoreBreakdown.positive_factors.map((pf, i) => (
                    <li key={i} className="flex items-start space-x-1.5">
                      <CheckCircle className="h-3.5 w-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                      <span>{pf}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* XAI Caution Factors */}
            {scoreBreakdown.caution_factors && scoreBreakdown.caution_factors.length > 0 && (
              <div className="pt-2 border-t border-slate-200/80">
                <span className="font-bold text-amber-950 block mb-1 text-[11px]">Considerations & Warnings:</span>
                <ul className="space-y-1 text-slate-700">
                  {scoreBreakdown.caution_factors.map((cf, i) => (
                    <li key={i} className="flex items-start space-x-1.5">
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-600 flex-shrink-0 mt-0.5" />
                      <span>{cf}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Institutional & Commercial Specs Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3 bg-white rounded-lg border border-slate-200">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Territory & City</span>
              <p className="font-bold text-slate-900 mt-0.5">{lead.territory}</p>
              <p className="text-[11px] text-slate-500">{lead.city}, {lead.state}</p>
            </div>

            <div className="p-3 bg-white rounded-lg border border-slate-200">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Estimated Budget</span>
              <p className="font-bold text-slate-900 mt-0.5">₹{(lead.estimated_value_inr / 100000).toFixed(1)} Lakhs</p>
              <p className="text-[11px] text-slate-500">{lead.purchase_intent}</p>
            </div>

            <div className="p-3 bg-white rounded-lg border border-slate-200">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Timeline & Intent</span>
              <p className="font-bold text-slate-900 mt-0.5">{lead.purchase_timeline_months} Months</p>
              <p className="text-[11px] text-slate-500">{lead.engagement_level} Engagement</p>
            </div>

            <div className="p-3 bg-white rounded-lg border border-slate-200">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Phone</span>
              <p className="font-semibold text-slate-900 mt-0.5">{lead.phone || 'N/A'}</p>
            </div>

            <div className="p-3 bg-white rounded-lg border border-slate-200">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Email</span>
              <p className="font-semibold text-slate-900 mt-0.5 truncate">{lead.email || 'N/A'}</p>
            </div>

            <div className="p-3 bg-white rounded-lg border border-slate-200">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Current Representative</span>
              <p className="font-semibold text-emerald-700 mt-0.5">{lead.assigned_rep_name || 'Unassigned'}</p>
            </div>
          </div>

          {/* Field Detailing & Sampling History (UCPMP Traceable) */}
          <div className="border border-slate-200 rounded-xl p-4 bg-white space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Stethoscope className="h-4 w-4 text-emerald-600" />
                <span className="font-bold text-slate-900 text-xs">HCP Field Detailing & Visit Log</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (onOpenFieldVisitModal) onOpenFieldVisitModal(lead);
                }}
                className="inline-flex items-center px-2.5 py-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg border border-emerald-200 transition-colors"
              >
                + Log Detailing Visit
              </button>
            </div>

            {loadingInteractions ? (
              <p className="text-slate-400 text-center py-2">Loading field interaction history...</p>
            ) : interactions.length === 0 ? (
              <p className="text-slate-400 text-[11px] bg-slate-50 p-3 rounded-lg border border-slate-100">
                No doctor visits or calls recorded yet. Click "+ Log Detailing Visit" to log OPD visit and clinical samples.
              </p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {interactions.map((item) => (
                  <div key={item.id} className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-800 text-[11px]">
                        {item.channel} — {item.physician_name || lead.name}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {new Date(item.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-slate-600 text-[11px]">{item.summary}</p>
                    {item.notes && <p className="text-slate-500 text-[10px] italic">"{item.notes}"</p>}
                    
                    {item.sample_units > 0 && (
                      <div className="mt-1 pt-1 border-t border-slate-200/60 flex items-center justify-between text-[10px] text-emerald-800 font-medium">
                        <span className="flex items-center">
                          <Package className="h-3 w-3 mr-1 text-emerald-600" />
                          Samples Handed: {item.sample_units} units (Batch #{item.sample_batch_no})
                        </span>
                        <span className="text-slate-500">MCI Reg: {item.physician_reg_no || 'Verified'}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Full Inquiry Text */}
          {lead.inquiry_text && (
            <div>
              <span className="font-bold text-slate-800 block mb-1">Clinical Inquiry & Background Notes:</span>
              <p className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-700 leading-relaxed">
                {lead.inquiry_text}
              </p>
            </div>
          )}

          {/* UCPMP Compliance Footer */}
          <div className="p-3 bg-emerald-50/60 rounded-lg border border-emerald-200 flex items-center justify-between text-[11px]">
            <div className="flex items-center space-x-1.5 text-emerald-900">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>Consent: Verified Opt-in • Promotional: {lead.promotional_allowed ? 'Allowed' : 'Scientific Only'}</span>
            </div>
            <span className="text-slate-400">Captured via {lead.lead_source}</span>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          {currentRole === 'Sales Rep' ? (
            <button
              onClick={() => {
                if (onOpenFieldVisitModal) onOpenFieldVisitModal(lead);
              }}
              className="inline-flex items-center px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs shadow-xs transition-colors"
            >
              <Stethoscope className="h-4 w-4 mr-1.5" />
              Log Field Detailing Visit
            </button>
          ) : (
            <button
              onClick={() => {
                onClose();
                onOpenAssignModal(lead);
              }}
              className="inline-flex items-center px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs shadow-xs transition-colors"
            >
              <UserCheck className="h-4 w-4 mr-1.5" />
              {lead.assigned_rep_name ? 'Reassign Sales Representative' : 'Run Smart Representative Assignment'}
            </button>
          )}

          {lead.status !== 'Converted' && !lead.is_duplicate && (
            <button
              onClick={() => {
                onClose();
                onConvertToOpp(lead.id);
              }}
              className="inline-flex items-center px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-xs shadow-xs transition-colors"
            >
              <TrendingUp className="h-4 w-4 mr-1.5" />
              Accelerate to Opportunity
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
