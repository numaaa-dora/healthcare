import React, { useState, useEffect } from 'react';
import { 
  X, 
  UserCheck, 
  Award, 
  MapPin, 
  Briefcase, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { api } from '../services/api';

export default function SmartAssignmentModal({ 
  lead, 
  onClose, 
  onAssigned, 
  currentRole 
}) {
  if (!lead) return null;

  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assigningId, setAssigningId] = useState(null);

  useEffect(() => {
    loadRecommendations();
  }, [lead.id]);

  const loadRecommendations = async () => {
    setLoading(true);
    try {
      const data = await api.getRecommendations(lead.id);
      setRecommendations(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAssign = async (repId) => {
    setAssigningId(repId);
    try {
      await api.assignRepresentative(lead.id, {
        representative_id: repId,
        assigned_by_role: currentRole,
        assigned_by_name: currentRole === 'Sales Manager' ? 'Sales Manager HQ' : 'Territory Lead'
      });
      if (onAssigned) onAssigned();
      onClose();
    } catch (err) {
      alert(err.message || 'Assignment failed');
    } finally {
      setAssigningId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-200 bg-slate-50 flex items-start justify-between">
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-mono text-xs font-bold text-slate-500">{lead.lead_code}</span>
              <span className="text-xs px-2 py-0.5 rounded font-bold bg-emerald-100 text-emerald-800">
                {lead.therapeutic_area} • {lead.territory}
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900 mt-1">Smart Sales Representative Assignment</h3>
            <p className="text-xs text-slate-500">
              Evaluating match weights across territory proximity (30%), specialization (25%), workload (15%), and win rate (15%).
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/50 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Target Lead Context Banner */}
        <div className="px-6 py-3 bg-slate-100/70 border-b border-slate-200 text-xs flex items-center justify-between">
          <div>
            <strong className="text-slate-800">{lead.organization_name}</strong>
            <span className="text-slate-500 ml-2">({lead.name}) • Budget: ₹{(lead.estimated_value_inr / 100000).toFixed(1)} Lakhs</span>
          </div>
          <span className="text-slate-500">Tier: <strong className="text-slate-800">{lead.qualification_tier}</strong></span>
        </div>

        {/* Sales Rep Restriction Warning Banner */}
        {currentRole === 'Sales Rep' && (
          <div className="px-6 py-2 bg-amber-50 border-b border-amber-200 text-xs text-amber-800 flex items-center space-x-2">
            <AlertTriangle className="h-4 w-4 text-amber-600 flex-shrink-0" />
            <span>Field Sales Rep role restriction: Lead reassignment authority is reserved for Sales Managers (HQ / Region).</span>
          </div>
        )}

        {/* Candidate Reps List */}
        <div className="p-6 space-y-4 overflow-y-auto flex-1 text-xs">
          {loading ? (
            <div className="py-12 text-center text-slate-400">
              <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-emerald-600 mx-auto mb-3"></div>
              Evaluating territorial models & workload capacity...
            </div>
          ) : recommendations.length === 0 ? (
            <div className="py-8 text-center text-slate-400">
              No active representatives found for this territory.
            </div>
          ) : (
            recommendations.map((rep, idx) => {
              const isTopRecommendation = idx === 0;
              const isAssigned = lead.assigned_rep_id === rep.representative_id;

              return (
                <div
                  key={rep.representative_id}
                  className={`p-4 rounded-xl border transition-all ${
                    isTopRecommendation
                      ? 'bg-emerald-50/40 border-emerald-400 shadow-xs ring-1 ring-emerald-300'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-sm text-slate-900">{rep.name}</span>
                        <span className="font-mono text-[10px] text-slate-400">{rep.rep_code}</span>
                        {isTopRecommendation && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-600 text-white">
                            <Sparkles className="h-3 w-3 mr-1" />
                            Top Recommendation
                          </span>
                        )}
                        {isAssigned && (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-100 text-blue-800">
                            Currently Assigned
                          </span>
                        )}
                      </div>

                      <div className="text-slate-600 mt-1 flex items-center space-x-3 text-[11px]">
                        <span className="flex items-center">
                          <MapPin className="h-3 w-3 mr-1 text-slate-400" />
                          {rep.territory}
                        </span>
                        <span className="flex items-center">
                          <Briefcase className="h-3 w-3 mr-1 text-slate-400" />
                          {rep.primary_specialty}
                        </span>
                        <span className="flex items-center">
                          <Clock className="h-3 w-3 mr-1 text-slate-400" />
                          Workload: {rep.current_active_leads}/{rep.max_lead_capacity} ({rep.availability_status})
                        </span>
                      </div>
                    </div>

                    {/* Match Score Gauge */}
                    <div className="text-right flex-shrink-0">
                      <div className="text-base font-black text-emerald-700">
                        {Math.round(rep.match_score)}%
                      </div>
                      <span className="text-[10px] text-slate-400 uppercase font-semibold">Match Score</span>
                    </div>
                  </div>

                  {/* Recommendation Badges & Feature Breakdown */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {rep.badges?.map((badge, bIdx) => (
                      <span
                        key={bIdx}
                        className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-700 border border-slate-200"
                      >
                        {badge}
                      </span>
                    ))}
                  </div>

                  {/* Transparent Match Factor Pills */}
                  <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center justify-between">
                    <div className="text-[10px] text-slate-500 space-x-2">
                      <span>Territory: <strong>{rep.score_breakdown?.territory_score}/30</strong></span>
                      <span>•</span>
                      <span>Specialty: <strong>{rep.score_breakdown?.specialization_score}/25</strong></span>
                      <span>•</span>
                      <span>Workload: <strong>{rep.score_breakdown?.availability_score}/15</strong></span>
                      <span>•</span>
                      <span>Performance: <strong>{rep.score_breakdown?.performance_score}/15</strong></span>
                    </div>

                    <button
                      onClick={() => handleAssign(rep.representative_id)}
                      disabled={assigningId === rep.representative_id || isAssigned || currentRole === 'Sales Rep'}
                      className={`inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-semibold shadow-xs transition-colors ${
                        isTopRecommendation
                          ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          : 'bg-slate-900 hover:bg-slate-800 text-white'
                      } disabled:opacity-50`}
                      title={currentRole === 'Sales Rep' ? 'Reassignment restricted for Sales Reps' : ''}
                    >
                      <UserCheck className="h-3.5 w-3.5 mr-1" />
                      {assigningId === rep.representative_id ? 'Assigning...' : isAssigned ? 'Assigned' : currentRole === 'Sales Rep' ? 'Restricted' : 'Assign Lead'}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white border border-slate-300 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-100 transition-colors"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
}
