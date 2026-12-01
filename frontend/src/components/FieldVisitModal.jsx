import React, { useState } from 'react';
import { 
  X, 
  UserCheck, 
  Calendar, 
  MapPin, 
  FileText, 
  Package, 
  ShieldCheck, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  Stethoscope
} from 'lucide-react';
import { api } from '../services/api';

export default function FieldVisitModal({ 
  lead, 
  currentUser, 
  onClose, 
  onSuccess 
}) {
  if (!lead) return null;

  const [channel, setChannel] = useState('In-Person Detailing');
  const [physicianName, setPhysicianName] = useState(lead.name || '');
  const [physicianRegNo, setPhysicianRegNo] = useState('KMC-58921-A');
  const [summary, setSummary] = useState(`Clinical detailing on ${lead.therapeutic_area} portfolio with ${lead.name}`);
  const [notes, setNotes] = useState('Reviewed clinical trial Phase III efficacy endpoints and hospital formulary submission timeline. Doctor requested technical dossier.');
  const [sentiment, setSentiment] = useState('Positive');
  const [outcome, setOutcome] = useState('Follow-up with technical monograph & commercial proposal');
  
  // Sample Distribution (UCPMP Clause 7)
  const [hasSamples, setHasSamples] = useState(true);
  const [sampleBatchNo, setSampleBatchNo] = useState(`${lead.therapeutic_area.slice(0, 4).toUpperCase()}-2026-B${Math.floor(100 + Math.random() * 900)}`);
  const [sampleUnits, setSampleUnits] = useState(2);
  const [nextVisitDate, setNextVisitDate] = useState(
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const payload = {
        lead_id: lead.id,
        rep_id: currentUser?.id || lead.assigned_rep_id,
        channel,
        summary,
        notes,
        sentiment,
        outcome,
        physician_name: physicianName,
        physician_reg_no: hasSamples ? physicianRegNo : null,
        sample_batch_no: hasSamples ? sampleBatchNo : null,
        sample_units: hasSamples ? parseInt(sampleUnits, 10) || 0 : 0,
        next_visit_date: nextVisitDate ? new Date(nextVisitDate).toISOString() : null
      };

      await api.logInteraction(lead.id, payload);
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to record field interaction');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden my-6 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-start justify-between">
          <div className="flex items-start space-x-3">
            <div className="p-2 bg-emerald-100 text-emerald-800 rounded-xl mt-0.5">
              <Stethoscope className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-mono text-[10px] font-bold text-slate-500">{lead.lead_code}</span>
                <span className="text-[10px] px-2 py-0.5 rounded font-bold bg-emerald-100 text-emerald-800">
                  {lead.therapeutic_area}
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-900 mt-0.5">Log HCP Field Detailing Visit</h3>
              <p className="text-xs text-slate-500">{lead.organization_name} • {lead.territory}</p>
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
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1 text-xs">
          
          {error && (
            <div className="p-3 bg-rose-50 text-rose-800 rounded-lg border border-rose-200 flex items-center space-x-2">
              <AlertCircle className="h-4 w-4 text-rose-600 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Interaction Channel & Clinician */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">Detailing Channel *</label>
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="In-Person Detailing">In-Person Doctor Visit (OPD/Chamber)</option>
                <option value="Scientific Discussion">Medical Science Liaison Meeting</option>
                <option value="Product Demo">Product / Equipment Trial Demo</option>
                <option value="Hospital Formulary Presentation">Hospital Formulary Committee</option>
                <option value="CME / Webinar">CME / Scientific Webinar</option>
                <option value="WhatsApp Follow-up">WhatsApp / Phone Follow-up</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">Doctor / Inquirer Name *</label>
              <input
                type="text"
                required
                value={physicianName}
                onChange={(e) => setPhysicianName(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Discussion Summary */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Clinical Discussion Headline *</label>
            <input
              type="text"
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Detailed Field Notes */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Detailing Observations & Clinician Feedback</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Clinician Sentiment & Outcome */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">Clinician Sentiment</label>
              <select
                value={sentiment}
                onChange={(e) => setSentiment(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Positive">Positive (High clinical buy-in)</option>
                <option value="Neutral">Neutral (Awaiting committee / peer review)</option>
                <option value="Hesitant">Hesitant (Competitor contract / price concerns)</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">Next Planned Visit Date</label>
              <input
                type="date"
                value={nextVisitDate}
                onChange={(e) => setNextVisitDate(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Sample Drug / Evaluation Kit Distribution (UCPMP Clause 7) */}
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="hasSamples"
                  checked={hasSamples}
                  onChange={(e) => setHasSamples(e.target.checked)}
                  className="rounded text-emerald-600 focus:ring-emerald-500 h-4 w-4"
                />
                <label htmlFor="hasSamples" className="font-bold text-slate-800 text-xs">
                  Clinical Evaluation Samples Distributed (UCPMP Clause 7 Compliance)
                </label>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">Regulated</span>
            </div>

            {hasSamples && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">Doctor Medical Reg. No.</label>
                  <input
                    type="text"
                    value={physicianRegNo}
                    onChange={(e) => setPhysicianRegNo(e.target.value)}
                    placeholder="e.g. KMC-58921-A"
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">Sample Batch #</label>
                  <input
                    type="text"
                    value={sampleBatchNo}
                    onChange={(e) => setSampleBatchNo(e.target.value)}
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">Units Handed</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={sampleUnits}
                    onChange={(e) => setSampleUnits(e.target.value)}
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            )}
            
            <p className="text-[10px] text-slate-500 flex items-center">
              <ShieldCheck className="h-3 w-3 mr-1 text-emerald-600 flex-shrink-0" />
              Logged automatically into the tamper-evident UCPMP Sample Audit Register.
            </p>
          </div>

          <div className="flex justify-end pt-2 space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-sm transition-colors disabled:opacity-50"
            >
              {isSubmitting ? 'Saving Visit Record...' : 'Confirm & Log Detailing Call'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
