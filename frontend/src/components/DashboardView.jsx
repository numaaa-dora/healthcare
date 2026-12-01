import React, { useState } from 'react';
import { 
  DollarSign, 
  Target, 
  Clock, 
  Users, 
  AlertCircle, 
  CheckCircle, 
  TrendingUp, 
  ArrowRight, 
  ShieldAlert,
  Building2,
  PieChart as PieIcon,
  BarChart2,
  Award,
  TrendingDown,
  ShieldCheck,
  Sparkles,
  HelpCircle,
  Filter,
  CheckCircle2,
  Flame,
  FileText
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend
} from 'recharts';

const COLORS = ['#059669', '#0284c7', '#8b5cf6', '#f59e0b', '#ec4899', '#64748b'];

const DEFAULT_WIN_DRIVERS = [
  { driver: 'Superior Phase-III Efficacy & Biomarker Data', count: 18, pct: 38, valueCr: 8.4, domain: 'Oncology' },
  { driver: 'Strong HOD & Clinical Key Opinion Leader Advocacy', count: 12, pct: 26, valueCr: 5.8, domain: 'Cardiology' },
  { driver: 'Faster Cold-Chain JIT Dispatch & Supply Reliability', count: 9, pct: 18, valueCr: 4.1, domain: 'All' },
  { driver: 'Transparent UCPMP Compliance & Ethics Endorsement', count: 6, pct: 12, valueCr: 2.7, domain: 'All' },
  { driver: 'Favorable Outcomes-Based Risk-Share Pricing Model', count: 3, pct: 6, valueCr: 1.3, domain: 'Oncology' }
];

const DEFAULT_LOSS_REASONS = [
  { reason: 'L1 Tender Price Floor Gap vs Generic Low-Bidder', count: 14, pct: 34, valueCr: 6.2, type: 'loss' },
  { reason: 'Incumbent Competitor Molecule Entrenched in Formulary', count: 10, pct: 24, valueCr: 4.4, type: 'loss' },
  { reason: 'P&T Committee Review Delayed / Institutional Postponement', count: 8, pct: 19, valueCr: 3.5, type: 'stall' },
  { reason: 'Cold-Chain 2-8°C Refrigerator Buffer Constraints', count: 5, pct: 13, valueCr: 2.4, type: 'loss' },
  { reason: 'Demanded Local Indian Patient Long-Term Cohort Registry', count: 4, pct: 10, valueCr: 1.8, type: 'stall' }
];

const OBJECTION_RECOVERY_DATA = [
  {
    objection: 'Unit price higher than generic/biosimilar alternatives',
    category: 'Commercial & Pricing',
    frequency: 'High (42 Deals)',
    recoveryRate: 68,
    topCounter: 'Health-Economics Cost-Per-Outcome Model (ICU stay reduction)',
    proofAsset: 'Phase-III Health Economics Dossier'
  },
  {
    objection: 'Hospital formulary already stocks competitor molecule',
    category: 'P&T / Formulary',
    frequency: 'High (36 Deals)',
    recoveryRate: 74,
    topCounter: 'Extended 72h room-temp stability & dual-source risk mitigation',
    proofAsset: 'Stability Testing & Zero Stock-Out Protocol'
  },
  {
    objection: 'Need local Indian patient safety data before clinical trial',
    category: 'Clinical & Safety',
    frequency: 'Medium (28 Deals)',
    recoveryRate: 82,
    topCounter: 'Phase-IV 1,240-patient Indian registry (Tata Memorial / Kidwai)',
    proofAsset: 'CDSCO Indian Multi-Center Study Monograph'
  },
  {
    objection: 'Cold-chain buffer capacity limited in hospital stores',
    category: 'Supply & Logistics',
    frequency: 'Medium (22 Deals)',
    recoveryRate: 71,
    topCounter: 'Bi-weekly staggered JIT consignment with IoT data loggers',
    proofAsset: 'JIT Cold-Chain Consignment Protocol'
  }
];

export default function DashboardView({ 
  analytics, 
  currentRole,
  currentUser,
  winLossRecords = [],
  onSelectLeadTab, 
  onSelectPipelineTab,
  onResolveStalledDeal 
}) {
  const isSalesRep = currentRole === 'Sales Rep';
  const defaultTerritory = isSalesRep ? 'Bengaluru Urban' : 'All';

  // Filters for Objection & Win/Loss Intelligence
  const [selectedDomain, setSelectedDomain] = useState('All');
  const [selectedTerritory, setSelectedTerritory] = useState(defaultTerritory);

  if (!analytics) {
    return (
      <div className="py-16 text-center text-slate-500">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600 mx-auto mb-4"></div>
        Loading life sciences sales intelligence...
      </div>
    );
  }

  const { kpis, stages, therapeutic_distribution, territory_performance, lead_sources, rep_workloads } = analytics;

  return (
    <div className="space-y-6">
      
      {/* Top Banner / Stalled Opportunities Alert Bar */}
      {kpis.stalled_opportunities_count > 0 && (
        <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-xl shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-amber-100 rounded-lg text-amber-800">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-amber-900">
                {kpis.stalled_opportunities_count} Stalled {kpis.stalled_opportunities_count === 1 ? 'Opportunity' : 'Opportunities'} — Action Required
              </h4>
              <p className="text-xs text-amber-700 mt-0.5">
                Deals with no stage progression in 14+ days. Review AI Next Best Action to prevent account slippage.
              </p>
            </div>
          </div>
          <button
            onClick={() => onSelectPipelineTab && onSelectPipelineTab(true)}
            className="inline-flex items-center px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors whitespace-nowrap"
          >
            Review Stalled Accounts
            <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
          </button>
        </div>
      )}

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Expected Pipeline Value */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Weighted Pipeline</span>
            <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold text-slate-900 tracking-tight">
              ₹{kpis.pipeline_value_crores} <span className="text-sm font-normal text-slate-500">Cr</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">₹{kpis.pipeline_value_lakhs} Lakhs across active stages</p>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <span>Avg Deal Win Rate</span>
            <span className="font-semibold text-emerald-600">{kpis.overall_conversion_rate_pct}%</span>
          </div>
        </div>

        {/* Lead Volume & Qualification */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Total Leads</span>
            <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold text-slate-900 tracking-tight">
              {kpis.total_leads}
            </div>
            <div className="flex items-center space-x-2 mt-1">
              <span className="inline-flex items-center text-xs font-medium text-emerald-700">
                <CheckCircle className="h-3 w-3 mr-1 text-emerald-500" />
                {kpis.qualified_leads} Qualified
              </span>
              <span className="text-slate-300">|</span>
              <span className="text-xs text-slate-500">{kpis.unqualified_leads} Nurturing</span>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <span>High-Priority (Hot)</span>
            <span className="font-semibold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
              {kpis.high_priority_hot_leads} Hot
            </span>
          </div>
        </div>

        {/* Routing & Assignment Velocity */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Routing Velocity</span>
            <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
              <Clock className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold text-slate-900 tracking-tight">
              {kpis.avg_assignment_time_hours} <span className="text-sm font-normal text-slate-500">hrs</span>
            </div>
            <p className="text-xs text-slate-500 mt-1">Avg time from capture to rep assignment</p>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <span>Pending Assignment</span>
            <span className={`font-semibold ${kpis.leads_pending_assignment > 0 ? 'text-amber-600' : 'text-slate-500'}`}>
              {kpis.leads_pending_assignment} Leads
            </span>
          </div>
        </div>

        {/* Opportunities Created */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow transition-shadow">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Active Deals</span>
            <div className="p-2 bg-teal-50 rounded-lg text-teal-600">
              <Target className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-2xl font-bold text-slate-900 tracking-tight">
              {kpis.total_opportunities}
            </div>
            <p className="text-xs text-slate-500 mt-1">In advanced clinical or contract stages</p>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <span>Active Sales Reps</span>
            <span className="font-semibold text-slate-800">{kpis.active_reps_count} Field Specialists</span>
          </div>
        </div>

      </div>

      {/* Visual Analytics Charts: Pipeline Stages & Therapeutic Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Deal Stage Funnel */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Life Sciences Opportunity Funnel</h3>
              <p className="text-xs text-slate-500">Distribution of active accounts across clinical evaluation & procurement</p>
            </div>
            <span className="text-xs text-slate-400 font-mono">Stages 1-6</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stages} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <XAxis 
                  dataKey="stage" 
                  tick={{ fontSize: 11 }} 
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip 
                  formatter={(value, name) => [value, name === 'count' ? 'Deals Count' : 'Value']}
                  contentStyle={{ backgroundColor: '#0f172a', color: '#fff', borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="count" fill="#0284c7" radius={[4, 4, 0, 0]}>
                  {stages.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Therapeutic Area Distribution */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Therapeutic Distribution</h3>
              <p className="text-xs text-slate-500">Pipeline concentration by medical domain</p>
            </div>
            <PieIcon className="h-4 w-4 text-slate-400" />
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={therapeutic_distribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="leads_count"
                >
                  {therapeutic_distribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', color: '#fff', borderRadius: '8px', fontSize: '12px' }}
                />
                <Legend 
                  verticalAlign="bottom" 
                  height={36} 
                  iconType="circle"
                  formatter={(value) => <span className="text-xs text-slate-600">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* NEW MODULE: OBJECTION & WIN / LOSS INTELLIGENCE SECTION */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-5">
        
        {/* Module Header & Filters */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-emerald-50 rounded-xl text-emerald-600 border border-emerald-100 shadow-xs">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-base font-bold text-slate-900">Objection & Win / Loss Intelligence</h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  AI Deal Attribution
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Macro analysis of key clinical & commercial drivers behind won institutional deals vs slipped or stalled accounts.
              </p>
            </div>
          </div>

          {/* Filters: Domain & Territory */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center space-x-1.5 text-xs text-slate-500">
              <Filter className="h-3.5 w-3.5 text-slate-400" />
              <span>Filters:</span>
            </div>

            {/* Therapeutic Domain Filter */}
            <select
              value={selectedDomain}
              onChange={(e) => setSelectedDomain(e.target.value)}
              className="text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
            >
              <option value="All">All Therapeutic Domains</option>
              <option value="Oncology">Oncology</option>
              <option value="Cardiology">Cardiology</option>
              <option value="Diagnostics">Diagnostics</option>
              <option value="Nephrology">Nephrology</option>
              <option value="Virology">Virology</option>
            </select>

            {/* Territory Filter (Locked if Sales Rep) */}
            <select
              value={selectedTerritory}
              onChange={(e) => setSelectedTerritory(e.target.value)}
              disabled={isSalesRep}
              className={`text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer ${
                isSalesRep ? 'opacity-80 bg-slate-100 cursor-not-allowed' : ''
              }`}
              title={isSalesRep ? 'Territory locked to assigned region (Bengaluru Urban)' : 'Filter by Territory'}
            >
              {isSalesRep ? (
                <option value="Bengaluru Urban">Bengaluru Urban (Field Rep)</option>
              ) : (
                <>
                  <option value="All">All National Territories</option>
                  <option value="Bengaluru Urban">Bengaluru Urban</option>
                  <option value="Mumbai Metro">Mumbai Metro</option>
                  <option value="Delhi NCR">Delhi NCR</option>
                  <option value="Hyderabad">Hyderabad</option>
                  <option value="Pune">Pune</option>
                </>
              )}
            </select>
          </div>
        </div>

        {/* Win/Loss Metric Highlights Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-200">
            <span className="text-[10px] text-emerald-800 font-bold uppercase tracking-wider">Handled Win Rate</span>
            <div className="text-xl font-black text-emerald-800 mt-0.5">74.2%</div>
            <p className="text-[11px] text-emerald-700 mt-0.5">+28.1% lift when using scientific battlecards</p>
          </div>

          <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-200">
            <span className="text-[10px] text-blue-800 font-bold uppercase tracking-wider">Top Win Driver</span>
            <div className="text-sm font-bold text-blue-900 mt-1 line-clamp-1">Phase-III Clinical Efficacy</div>
            <p className="text-[11px] text-blue-700 mt-0.5">38% of awarded contracts (₹8.4 Cr)</p>
          </div>

          <div className="p-3 bg-rose-50/50 rounded-xl border border-rose-200">
            <span className="text-[10px] text-rose-800 font-bold uppercase tracking-wider">Top Loss Barrier</span>
            <div className="text-sm font-bold text-rose-900 mt-1 line-clamp-1">L1 Tender Pricing Gap</div>
            <p className="text-[11px] text-rose-700 mt-0.5">34% of slipped deals vs low-bidder</p>
          </div>

          <div className="p-3 bg-purple-50/50 rounded-xl border border-purple-200">
            <span className="text-[10px] text-purple-800 font-bold uppercase tracking-wider">Avg. Stall Recovery</span>
            <div className="text-xl font-black text-purple-800 mt-0.5">11.4 Days</div>
            <p className="text-[11px] text-purple-700 mt-0.5">Time to unblock P&T review with proof assets</p>
          </div>
        </div>

        {/* Two-Column Comparison: Top Win Drivers vs Top Loss / Stall Reasons */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pt-1">
          
          {/* Column A: Top Win Drivers */}
          <div className="p-4 bg-slate-50/70 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Top Win Drivers (Awarded Deals)</h4>
              </div>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                48 Accounts Won
              </span>
            </div>

            <div className="space-y-3 pt-1">
              {DEFAULT_WIN_DRIVERS.map((item, idx) => (
                <div key={idx} className="space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800 line-clamp-1 text-[11px]">
                      {idx + 1}. {item.driver}
                    </span>
                    <span className="font-bold text-emerald-700 flex-shrink-0 text-[11px] ml-2">
                      {item.pct}% (₹{item.valueCr} Cr)
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                      style={{ width: `${item.pct * 2.2}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Column B: Top Stall & Loss Reasons */}
          <div className="p-4 bg-slate-50/70 rounded-xl border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <TrendingDown className="h-4 w-4 text-rose-600" />
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Top Stall & Loss Barriers</h4>
              </div>
              <span className="text-[10px] font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded">
                41 Slipped / Stalled
              </span>
            </div>

            <div className="space-y-3 pt-1">
              {DEFAULT_LOSS_REASONS.map((item, idx) => (
                <div key={idx} className="space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800 line-clamp-1 text-[11px]">
                      {idx + 1}. {item.reason}
                    </span>
                    <span className={`font-bold flex-shrink-0 text-[11px] ml-2 ${
                      item.type === 'stall' ? 'text-amber-700' : 'text-rose-700'
                    }`}>
                      {item.pct}% (₹{item.valueCr} Cr)
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        item.type === 'stall' ? 'bg-amber-500' : 'bg-rose-500'
                      }`}
                      style={{ width: `${item.pct * 2.2}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Objection Recovery Matrix Preview Table */}
        <div className="pt-2">
          <div className="flex items-center justify-between mb-2.5">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-1.5">
              <Sparkles className="h-4 w-4 text-emerald-600" />
              <span>Institutional Objection Recovery Performance</span>
            </h4>
            <span className="text-[11px] text-slate-400">Battlecards deployed across sales teams</span>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 font-semibold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="px-3.5 py-2.5">Common Hospital Objection</th>
                  <th className="px-3 py-2.5">Category</th>
                  <th className="px-3 py-2.5 text-center">Win Recovery Rate</th>
                  <th className="px-3.5 py-2.5">Recommended Counter-Strategy</th>
                  <th className="px-3.5 py-2.5">Proof Asset</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {OBJECTION_RECOVERY_DATA.map((obj, i) => (
                  <tr key={i} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-3.5 py-2.5 font-semibold text-slate-800">
                      "{obj.objection}"
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-700">
                        {obj.category}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 whitespace-nowrap text-center">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        {obj.recoveryRate}% Recovery
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 text-slate-600 text-[11px]">
                      {obj.topCounter}
                    </td>
                    <td className="px-3.5 py-2.5 whitespace-nowrap">
                      <span className="inline-flex items-center text-[10px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">
                        <FileText className="h-3 w-3 mr-1 text-emerald-600" />
                        {obj.proofAsset}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Territory-wise Performance & Rep Workload */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Territory Performance */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Territory Market Coverage</h3>
              <p className="text-xs text-slate-500">Lead density and win rates across metro clusters</p>
            </div>
            <Building2 className="h-4 w-4 text-slate-400" />
          </div>
          <div className="divide-y divide-slate-100">
            {territory_performance.map((tp) => (
              <div key={tp.territory} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-slate-800">{tp.territory}</p>
                  <p className="text-slate-500">{tp.leads_count} Active Accounts</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-slate-900">₹{(tp.pipeline_value_inr / 100000).toFixed(1)} L</p>
                  <p className="text-emerald-600 font-medium">{tp.win_rate}% Win Rate</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Rep Workload & Capacity Utilization */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Representative Capacity & Workload</h3>
              <p className="text-xs text-slate-500">Active leads against maximum coverage capacity</p>
            </div>
            <Users className="h-4 w-4 text-slate-400" />
          </div>
          <div className="space-y-3.5">
            {rep_workloads.map((rep) => {
              const isOverloaded = rep.utilization_pct >= 85;
              return (
                <div key={rep.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium text-slate-800">{rep.name} ({rep.territory})</span>
                    <span className={`font-semibold ${isOverloaded ? 'text-rose-600' : 'text-slate-600'}`}>
                      {rep.active_leads} / {rep.capacity} ({rep.utilization_pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all ${
                        isOverloaded ? 'bg-rose-500' : rep.utilization_pct > 60 ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.min(100, rep.utilization_pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
}
