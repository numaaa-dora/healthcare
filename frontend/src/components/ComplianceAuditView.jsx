import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  FileText, 
  Filter, 
  Download, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  User, 
  Lock, 
  Layers, 
  ChevronRight, 
  LogIn, 
  LogOut, 
  RefreshCw, 
  MapPin, 
  Mail, 
  Ban,
  Package,
  CheckCircle2,
  Sparkles,
  HelpCircle,
  Stethoscope
} from 'lucide-react';
import { api } from '../services/api';

export default function ComplianceAuditView({ currentRole, sessionAuditTrail = [], currentUser }) {
  const [auditLogs, setAuditLogs] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [samplesLedger, setSamplesLedger] = useState([]);
  const [entityFilter, setEntityFilter] = useState('All');
  const [actionFilter, setActionFilter] = useState('All');
  const [activeSubTab, setActiveSubTab] = useState('audit_logs'); // 'audit_logs', 'samples_ledger', 'validator', 'ucpmp_code'
  const [loading, setLoading] = useState(true);
  const [selectedLog, setSelectedLog] = useState(null);

  // Outreach Validator State
  const [validatorText, setValidatorText] = useState('Dear Dr. Swaminathan, we would like to share the Phase III clinical trial efficacy dossier on our targeted oncology regimens.');
  const [validatorOrg, setValidatorOrg] = useState('Manipal Hospital Old Airport Road');
  const [validatorIsPromo, setValidatorIsPromo] = useState(false);
  const [validationResult, setValidationResult] = useState(null);
  const [validating, setValidating] = useState(false);

  useEffect(() => {
    loadComplianceData();
  }, [entityFilter, actionFilter]);

  const loadComplianceData = async () => {
    setLoading(true);
    try {
      const [logs, met, samples] = await Promise.all([
        api.getAuditLogs(entityFilter, actionFilter),
        api.getComplianceMetrics(),
        api.getSamplesAudit()
      ]);
      setAuditLogs(logs);
      setMetrics(met);
      setSamplesLedger(samples);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Merge server audit logs with session audit trail
  const allLogs = [...sessionAuditTrail, ...auditLogs].sort((a, b) => 
    new Date(b.timestamp) - new Date(a.timestamp)
  );

  // Apply filters to merged logs
  const filteredLogs = allLogs.filter(log => {
    if (entityFilter !== 'All' && log.entity_type !== entityFilter) return false;
    if (actionFilter !== 'All' && log.action !== actionFilter) return false;
    return true;
  });

  const handleExportCSV = () => {
    if (!filteredLogs.length) return;
    const headers = ["ID", "Timestamp", "Entity Type", "Entity Name", "Action", "Actor Role", "Actor Name", "Compliance Note"];
    const rows = filteredLogs.map(l => [
      l.id,
      new Date(l.timestamp).toISOString(),
      `"${l.entity_type}"`,
      `"${l.entity_name || ''}"`,
      `"${l.action}"`,
      `"${l.actor_role}"`,
      `"${l.actor_name}"`,
      `"${l.compliance_note || ''}"`
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `pharmalead_compliance_audit_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleRunValidation = async () => {
    setValidating(true);
    try {
      const res = await api.validateOutreach({
        text: validatorText,
        is_promotional: validatorIsPromo,
        organization_name: validatorOrg
      });
      setValidationResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setValidating(false);
    }
  };

  const getActionBadgeStyle = (action) => {
    if (action.includes('Sample')) return 'bg-emerald-100 text-emerald-800 border border-emerald-300';
    if (action.includes('Duplicate')) return 'bg-amber-100 text-amber-800 border border-amber-300';
    if (action.includes('Captured') || action.includes('Scored')) return 'bg-teal-100 text-teal-800 border border-teal-200';
    if (action.includes('Assigned')) return 'bg-blue-100 text-blue-800 border border-blue-200';
    return 'bg-slate-100 text-slate-700 border border-slate-200';
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <ShieldCheck className="h-5 w-5 text-emerald-600" />
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">Compliance, Data Privacy & UCPMP Governance</h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Enforcing the Uniform Code for Pharmaceuticals Marketing Practices (UCPMP 2024), physician consent registry, and doctor sample distribution ledger.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="inline-flex items-center px-3.5 py-2 border border-slate-300 text-xs font-bold rounded-lg bg-white text-slate-700 hover:bg-slate-50 shadow-xs transition-colors"
        >
          <Download className="h-4 w-4 mr-1.5 text-slate-500" />
          Export Audit Trail (CSV)
        </button>
      </div>

      {/* Compliance Posture KPIs */}
      {metrics && (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">HCP Consent Registry</span>
            <div className="text-2xl font-black text-emerald-700 mt-1">{metrics.consent_opt_in_pct}%</div>
            <p className="text-[11px] text-slate-500 mt-0.5">{metrics.consent_opt_in_count} of {metrics.total_leads_audited} accounts with verified opt-in</p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Scientific-Only Gatekeeper</span>
            <div className="text-2xl font-black text-amber-700 mt-1">{metrics.scientific_only_restricted_count}</div>
            <p className="text-[11px] text-slate-500 mt-0.5">Government & academic institutions restricted from promotional pitches</p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Sample Distribution Records</span>
            <div className="text-2xl font-black text-slate-900 mt-1">{samplesLedger.length} Handouts</div>
            <p className="text-[11px] text-slate-500 mt-0.5">Traceable under UCPMP Clause 7 doctor sample rules</p>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
            <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Audit Log Retention</span>
            <div className="text-2xl font-black text-slate-900 mt-1">{metrics.audit_retention_days} <span className="text-xs text-slate-400 font-normal">Days</span></div>
            <p className="text-[11px] text-slate-500 mt-0.5">5-year statutory life sciences audit compliance</p>
          </div>
        </div>
      )}

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-slate-200 bg-white px-4 pt-2 rounded-t-xl space-x-4 text-xs font-semibold">
        <button
          onClick={() => setActiveSubTab('audit_logs')}
          className={`pb-3 px-1 border-b-2 transition-colors ${
            activeSubTab === 'audit_logs' 
              ? 'border-emerald-600 text-emerald-700 font-bold' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Immutable Event Audit Log ({filteredLogs.length})
        </button>

        <button
          onClick={() => setActiveSubTab('samples_ledger')}
          className={`pb-3 px-1 border-b-2 transition-colors ${
            activeSubTab === 'samples_ledger' 
              ? 'border-emerald-600 text-emerald-700 font-bold' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Doctor Drug Sample Register (Clause 7)
        </button>

        <button
          onClick={() => setActiveSubTab('validator')}
          className={`pb-3 px-1 border-b-2 transition-colors ${
            activeSubTab === 'validator' 
              ? 'border-emerald-600 text-emerald-700 font-bold' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Promotional Outreach Validator Tool
        </button>

        <button
          onClick={() => setActiveSubTab('ucpmp_code')}
          className={`pb-3 px-1 border-b-2 transition-colors ${
            activeSubTab === 'ucpmp_code' 
              ? 'border-emerald-600 text-emerald-700 font-bold' 
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          UCPMP 2024 Statutory Guidelines
        </button>
      </div>

      {/* SUB-TAB 1: AUDIT LOGS */}
      {activeSubTab === 'audit_logs' && (
        <div className="space-y-4">
          {/* Filter Toolbar */}
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center space-x-3 text-xs">
              <span className="font-semibold text-slate-700 flex items-center">
                <Filter className="h-3.5 w-3.5 mr-1 text-slate-400" />
                Filter Log:
              </span>

              <select
                value={entityFilter}
                onChange={(e) => setEntityFilter(e.target.value)}
                className="px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white text-slate-700 focus:outline-none"
              >
                <option value="All">All Entities</option>
                <option value="Lead">Lead Intake</option>
                <option value="Opportunity">Opportunity Stage</option>
                <option value="Compliance">Compliance & Sampling</option>
                <option value="SalesRepresentative">Representative</option>
              </select>

              <select
                value={actionFilter}
                onChange={(e) => setActionFilter(e.target.value)}
                className="px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white text-slate-700 focus:outline-none"
              >
                <option value="All">All Actions</option>
                <option value="Captured & Scored">Captured & Scored</option>
                <option value="Assigned">Assigned</option>
                <option value="Drug Sample Distributed">Drug Sample Distributed</option>
                <option value="Stage Advanced">Stage Advanced</option>
                <option value="Duplicate Detected">Duplicate Detected</option>
              </select>
            </div>

            <span className="text-xs text-slate-400">
              Showing {filteredLogs.length} verified audit records
            </span>
          </div>

          {/* Audit Log Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="px-4 py-3">Timestamp</th>
                    <th className="px-4 py-3">Entity</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Actor / Role</th>
                    <th className="px-4 py-3">Compliance & Governance Note</th>
                    <th className="px-4 py-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  {filteredLogs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-12 text-center text-slate-400">
                        No audit records match the selected filters.
                      </td>
                    </tr>
                  ) : (
                    filteredLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-4 py-3.5 whitespace-nowrap text-slate-500 font-mono text-[11px]">
                          {new Date(log.timestamp).toLocaleString()}
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className="font-semibold text-slate-800">{log.entity_name || log.entity_type}</span>
                          <span className="block text-[10px] text-slate-400 font-mono">
                            {log.entity_type} {log.entity_id ? `#${log.entity_id}` : ''}
                          </span>
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold ${getActionBadgeStyle(log.action)}`}>
                            {log.action}
                          </span>
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <div className="font-medium text-slate-800">{log.actor_name}</div>
                          <div className="text-[10px] text-slate-400">{log.actor_role}</div>
                        </td>

                        <td className="px-4 py-3.5 text-slate-600 text-[11px] max-w-xs truncate">
                          {log.compliance_note || 'Logged in accordance with standard UCPMP compliance guidelines.'}
                        </td>

                        <td className="px-4 py-3.5 text-right whitespace-nowrap">
                          <button
                            onClick={() => setSelectedLog(log)}
                            className="text-emerald-600 hover:text-emerald-800 font-bold text-xs"
                          >
                            Inspect
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: DOCTOR DRUG SAMPLES REGISTER (UCPMP CLAUSE 7) */}
      {activeSubTab === 'samples_ledger' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden space-y-4 p-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Physician Drug & Diagnostic Sample Distribution Ledger</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Statutory record of evaluation samples handed over to Registered Medical Practitioners (RMPs) with medical council registration numbers.
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
              Clause 7 UCPMP Compliant
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="px-4 py-3">Physician Name</th>
                  <th className="px-4 py-3">Medical Council Reg #</th>
                  <th className="px-4 py-3">Hospital / Facility</th>
                  <th className="px-4 py-3">Sample Batch #</th>
                  <th className="px-4 py-3">Units Handed</th>
                  <th className="px-4 py-3">Representative</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {samplesLedger.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 whitespace-nowrap font-bold text-slate-900">
                      {s.physician_name}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-mono text-emerald-700 font-semibold">
                      {s.physician_reg_no}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-slate-700">
                      <div>{s.organization_name}</div>
                      <span className="text-[10px] text-slate-400">{s.territory}</span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-mono text-slate-600">
                      {s.sample_batch_no}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap font-bold text-slate-800">
                      {s.sample_units} units
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-slate-700">
                      {s.rep_name}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        <CheckCircle2 className="h-3 w-3 mr-1 text-emerald-600" />
                        Accounted
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: PROMOTIONAL OUTREACH VALIDATOR TOOL */}
      {activeSubTab === 'validator' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Real-Time Outreach & Pitch Compliance Validator</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Verify detailing emails, WhatsApp follow-ups, and commercial proposals against UCPMP 2024 to detect prohibited inducements before sending.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">Target Healthcare Facility</label>
              <input
                type="text"
                value={validatorOrg}
                onChange={(e) => setValidatorOrg(e.target.value)}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-700 mb-1">Communication Type</label>
              <select
                value={validatorIsPromo ? 'promo' : 'scientific'}
                onChange={(e) => setValidatorIsPromo(e.target.value === 'promo')}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="scientific">Scientific / Clinical Trial Monograph (Non-Promotional)</option>
                <option value="promo">Commercial Proposal / Formulary Pricing (Promotional)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-slate-700 mb-1">Draft Pitch / Email Message</label>
            <textarea
              rows={4}
              value={validatorText}
              onChange={(e) => setValidatorText(e.target.value)}
              placeholder="Paste or write message to check for compliance..."
              className="w-full text-xs p-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-[11px] text-slate-400">
              Checks Clause 4 (Gifts/Vouchers), Clause 5 (Travel/Hospitality), and Facility Status
            </span>
            <button
              onClick={handleRunValidation}
              disabled={validating}
              className="inline-flex items-center px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-xs transition-colors"
            >
              <Sparkles className="h-3.5 w-3.5 mr-1.5" />
              {validating ? 'Auditing Text...' : 'Run UCPMP Audit Check'}
            </button>
          </div>

          {validationResult && (
            <div className={`p-4 rounded-xl border mt-3 text-xs space-y-2 ${
              validationResult.is_compliant 
                ? 'bg-emerald-50/70 border-emerald-300 text-emerald-900' 
                : 'bg-rose-50/70 border-rose-300 text-rose-900'
            }`}>
              <div className="flex items-center space-x-2 font-bold text-sm">
                {validationResult.is_compliant ? (
                  <>
                    <CheckCircle className="h-4 w-4 text-emerald-600" />
                    <span>Communication Approved: 100% UCPMP 2024 Compliant</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-4 w-4 text-rose-600" />
                    <span>Compliance Block: {validationResult.violations.length} Potential Violation(s) Flagged</span>
                  </>
                )}
              </div>

              {!validationResult.is_compliant && (
                <ul className="space-y-1 list-disc pl-5 pt-1 text-[11px]">
                  {validationResult.violations.map((v, i) => (
                    <li key={i} className="font-semibold text-rose-800">{v}</li>
                  ))}
                </ul>
              )}

              <p className="text-[11px] pt-1">
                <strong>Standard:</strong> {validationResult.ucpmp_clause} • <em>{validationResult.guidance}</em>
              </p>
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 4: UCPMP 2024 STATUTORY GUIDELINES */}
      {activeSubTab === 'ucpmp_code' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4 text-xs text-slate-700 leading-relaxed">
          <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Uniform Code for Pharmaceuticals Marketing Practices (UCPMP 2024)</h3>
              <p className="text-xs text-slate-500">Department of Pharmaceuticals, Ministry of Chemicals and Fertilizers, Govt. of India</p>
            </div>
            <span className="px-2.5 py-1 rounded bg-slate-100 font-mono text-[10px] text-slate-600 border border-slate-200">
              Statutory Benchmark
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <strong className="text-slate-900 block text-xs">Clause 4: Prohibition of Gifts & Pecuniary Advantages</strong>
              <p className="text-slate-600 text-[11px]">
                No gift, cash equivalent, or financial inducement shall be supplied, offered or promised to healthcare professionals or their family members by any pharmaceutical entity.
              </p>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <strong className="text-slate-900 block text-xs">Clause 5: Travel, Hospitality & Sponsorship Restrictions</strong>
              <p className="text-slate-600 text-[11px]">
                Pharmaceutical companies shall not extend travel facilities, hotel accommodations, or personal hospitality to healthcare professionals attending workshops or conferences.
              </p>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <strong className="text-slate-900 block text-xs">Clause 6: Continuous Medical Education (CME) Standards</strong>
              <p className="text-slate-600 text-[11px]">
                Scientific and educational exchanges must be transparent, documented, and conducted strictly in accordance with recognized medical institution affiliations.
              </p>
            </div>

            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <strong className="text-slate-900 block text-xs">Clause 7: Free Samples Distribution Accountability</strong>
              <p className="text-slate-600 text-[11px]">
                Free samples of drugs must be distributed only to qualified registered medical practitioners in modest quantities with clear record of physician council registration numbers and batch details.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Inspect Log Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-sm">Audit Log Event #{selectedLog.id}</h3>
              <button
                onClick={() => setSelectedLog(null)}
                className="text-slate-400 hover:text-slate-600 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div className="grid grid-cols-2 gap-2 p-2.5 bg-slate-50 rounded">
                <div>
                  <span className="text-slate-400 text-[10px] block">Actor</span>
                  <strong className="text-slate-800">{selectedLog.actor_name} ({selectedLog.actor_role})</strong>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block">Action</span>
                  <strong className="text-slate-800">{selectedLog.action}</strong>
                </div>
              </div>

              <div>
                <span className="text-slate-400 text-[10px] block">Timestamp</span>
                <strong className="text-slate-800 font-mono">{new Date(selectedLog.timestamp).toLocaleString()}</strong>
              </div>

              <div>
                <span className="text-slate-400 text-[10px] block">Compliance Verification:</span>
                <p className="p-2 bg-emerald-50 text-emerald-900 rounded border border-emerald-100">
                  {selectedLog.compliance_note}
                </p>
              </div>

              <div>
                <span className="text-slate-400 text-[10px] block">Event Payload (JSON):</span>
                <pre className="p-3 bg-slate-900 text-emerald-400 rounded-lg font-mono text-[11px] overflow-x-auto max-h-48">
                  {JSON.stringify(selectedLog.details, null, 2)}
                </pre>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
