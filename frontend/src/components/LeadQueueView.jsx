import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  Flame, 
  Thermometer, 
  Snowflake, 
  UserCheck, 
  AlertTriangle, 
  CheckCircle, 
  Eye, 
  ArrowRight, 
  Building2, 
  MapPin, 
  Tag, 
  TrendingUp, 
  Sparkles,
  GitMerge,
  ShieldCheck,
  Lock,
  Stethoscope,
  Briefcase,
  Users
} from 'lucide-react';

export default function LeadQueueView({ 
  leads = [], 
  onSelectLead, 
  onOpenAssignModal,
  onOpenFieldVisitModal,
  onResolveDuplicate,
  onConvertToOpp,
  currentRole,
  currentUser 
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [territoryFilter, setTerritoryFilter] = useState('All');
  const [tierFilter, setTierFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [therapeuticFilter, setTherapeuticFilter] = useState('All');
  const [repScopeFilter, setRepScopeFilter] = useState('all'); // 'all', 'my_assigned'

  // Calculate my assigned count for field reps
  const myAssignedLeads = leads.filter(l => 
    currentUser?.name && l.assigned_rep_name?.toLowerCase().includes(currentUser.name.toLowerCase().split(' ')[0])
  );

  // Filter leads
  const filteredLeads = leads.filter(lead => {
    // Rep scope filter
    if (repScopeFilter === 'my_assigned') {
      const matchRep = currentUser?.name && lead.assigned_rep_name?.toLowerCase().includes(currentUser.name.toLowerCase().split(' ')[0]);
      if (!matchRep) return false;
    }

    if (territoryFilter !== 'All' && lead.territory !== territoryFilter) return false;
    if (tierFilter !== 'All' && lead.qualification_tier !== tierFilter) return false;
    if (statusFilter !== 'All' && lead.status !== statusFilter) return false;
    if (therapeuticFilter !== 'All' && lead.therapeutic_area !== therapeuticFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = lead.name?.toLowerCase().includes(q);
      const matchOrg = lead.organization_name?.toLowerCase().includes(q);
      const matchCode = lead.lead_code?.toLowerCase().includes(q);
      const matchCity = lead.city?.toLowerCase().includes(q);
      if (!matchName && !matchOrg && !matchCode && !matchCity) return false;
    }
    return true;
  });

  const duplicateLeads = leads.filter(l => l.is_duplicate);

  return (
    <div className="space-y-6">
      
      {/* Scope Switcher for Field Reps & Sales Managers */}
      {currentRole === 'Sales Rep' && (
        <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-emerald-600 text-white rounded-lg">
              <Briefcase className="h-4 w-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900">
                Field Representative Territory View: {currentUser?.territory || 'Assigned Territory'}
              </h4>
              <p className="text-[11px] text-slate-600">
                Logged in as <strong>{currentUser?.name || 'Field Sales Rep'}</strong>. Manage your assigned hospital OPD calls and detailing visits.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-1.5 bg-white p-1 rounded-lg border border-emerald-200 text-xs">
            <button
              onClick={() => setRepScopeFilter('all')}
              className={`px-3 py-1 rounded font-semibold transition-colors ${
                repScopeFilter === 'all' 
                  ? 'bg-slate-900 text-white' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Territory Leads ({leads.length})
            </button>
            <button
              onClick={() => setRepScopeFilter('my_assigned')}
              className={`px-3 py-1 rounded font-semibold transition-colors ${
                repScopeFilter === 'my_assigned' 
                  ? 'bg-emerald-600 text-white' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              My Accounts ({myAssignedLeads.length})
            </button>
          </div>
        </div>
      )}

      {/* Duplicate Alert Banner if duplicates exist */}
      {duplicateLeads.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 shadow-xs">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="p-1.5 bg-amber-100 text-amber-800 rounded-lg">
                <GitMerge className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-amber-900 uppercase tracking-wider">
                  Deduplication Alert ({duplicateLeads.length} Potential Cross-Rep Conflicts Flagged)
                </h4>
                <p className="text-xs text-amber-700 mt-0.5">
                  Prospects matched existing active institutional accounts by phone, email, or facility name. Resolve duplicates to prevent multiple sales reps engaging the same clinical procurement committee.
                </p>
              </div>
            </div>
            <button
              onClick={() => setStatusFilter('Potential Duplicate')}
              className="text-xs font-semibold px-3 py-1.5 bg-amber-600 text-white rounded-lg hover:bg-amber-700 transition-colors whitespace-nowrap ml-3"
            >
              Filter Duplicates
            </button>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="h-4 w-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Doctor, Hospital, Lead ID, or City..."
              className="w-full text-xs pl-9 pr-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {/* Quick Filters */}
          <div className="flex flex-wrap items-center gap-2">
            
            {/* Territory Filter */}
            <select
              value={territoryFilter}
              onChange={(e) => setTerritoryFilter(e.target.value)}
              className="text-xs px-2.5 py-2 border border-slate-300 rounded-lg bg-white text-slate-700 focus:outline-none"
            >
              <option value="All">All Territories</option>
              <option value="Bengaluru Urban">Bengaluru Urban</option>
              <option value="Mumbai Metro">Mumbai Metro</option>
              <option value="Delhi NCR">Delhi NCR</option>
              <option value="Hyderabad">Hyderabad</option>
              <option value="Chennai">Chennai</option>
              <option value="Ahmedabad">Ahmedabad</option>
            </select>

            {/* Tier Filter */}
            <select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value)}
              className="text-xs px-2.5 py-2 border border-slate-300 rounded-lg bg-white text-slate-700 focus:outline-none"
            >
              <option value="All">All Tiers</option>
              <option value="Hot">Hot (75-100)</option>
              <option value="Warm">Warm (45-74)</option>
              <option value="Cold">Cold (&lt;45)</option>
            </select>

            {/* Therapeutic Filter */}
            <select
              value={therapeuticFilter}
              onChange={(e) => setTherapeuticFilter(e.target.value)}
              className="text-xs px-2.5 py-2 border border-slate-300 rounded-lg bg-white text-slate-700 focus:outline-none"
            >
              <option value="All">All Therapeutic</option>
              <option value="Oncology">Oncology</option>
              <option value="Cardiology">Cardiology</option>
              <option value="Diagnostics">Diagnostics</option>
              <option value="Vaccines">Vaccines</option>
              <option value="Nephrology">Nephrology</option>
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs px-2.5 py-2 border border-slate-300 rounded-lg bg-white text-slate-700 focus:outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="Qualified">Qualified</option>
              <option value="Assigned">Assigned</option>
              <option value="Converted">Converted</option>
              <option value="Potential Duplicate">Potential Duplicate</option>
              <option value="Enriched">Enriched</option>
            </select>

          </div>

        </div>

        {/* Active Result Count & Filter Reset */}
        <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
          <span>Showing <strong>{filteredLeads.length}</strong> of {leads.length} recorded life sciences leads</span>
          {(territoryFilter !== 'All' || tierFilter !== 'All' || statusFilter !== 'All' || therapeuticFilter !== 'All' || searchQuery || repScopeFilter !== 'all') && (
            <button
              onClick={() => {
                setTerritoryFilter('All');
                setTierFilter('All');
                setStatusFilter('All');
                setTherapeuticFilter('All');
                setSearchQuery('');
                setRepScopeFilter('all');
              }}
              className="text-emerald-600 hover:underline font-semibold"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {/* Main Leads Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-4 py-3">Lead ID & Prospect</th>
                <th className="px-4 py-3">Organization & Type</th>
                <th className="px-4 py-3">Therapeutic Domain</th>
                <th className="px-4 py-3">Territory</th>
                <th className="px-4 py-3">Qualification Score</th>
                <th className="px-4 py-3">Assigned Sales Rep</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-slate-400">
                    No leads found matching the selected filters.
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead) => {
                  const isHot = lead.qualification_tier === 'Hot';
                  const isWarm = lead.qualification_tier === 'Warm';

                  return (
                    <tr 
                      key={lead.id} 
                      className={`hover:bg-slate-50/80 transition-colors ${lead.is_duplicate ? 'bg-amber-50/30' : ''}`}
                    >
                      {/* Code & Contact */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="font-mono text-[11px] font-semibold text-slate-700">{lead.lead_code}</div>
                        <div className="font-semibold text-slate-900 mt-0.5">{lead.name}</div>
                        <div className="text-[11px] text-slate-500">{lead.designation || 'Specialist'}</div>
                      </td>

                      {/* Organization */}
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-800 line-clamp-1">{lead.organization_name}</div>
                        <span className="inline-block mt-0.5 px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
                          {lead.org_type}
                        </span>
                      </td>

                      {/* Therapeutic Area & Deal Value */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="font-semibold text-slate-800">{lead.therapeutic_area}</span>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          ₹{(lead.estimated_value_inr / 100000).toFixed(1)} Lakhs • {lead.purchase_intent}
                        </div>
                      </td>

                      {/* Territory */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="text-slate-800 font-medium flex items-center">
                          <MapPin className="h-3 w-3 mr-1 text-slate-400" />
                          {lead.territory}
                        </div>
                        <div className="text-[11px] text-slate-400">{lead.city}</div>
                      </td>

                      {/* Qualification Score & Tier */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                            isHot 
                              ? 'bg-rose-100 text-rose-700 border border-rose-200' 
                              : isWarm 
                                ? 'bg-amber-100 text-amber-700 border border-amber-200' 
                                : 'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}>
                            {Math.round(lead.qualification_score)}
                          </div>
                          <div>
                            <span className={`inline-flex items-center text-[10px] font-bold uppercase tracking-wider ${
                              isHot ? 'text-rose-600' : isWarm ? 'text-amber-600' : 'text-slate-500'
                            }`}>
                              {isHot && <Flame className="h-3 w-3 mr-0.5 text-rose-500" />}
                              {isWarm && <Thermometer className="h-3 w-3 mr-0.5 text-amber-500" />}
                              {lead.qualification_tier}
                            </span>
                            <div className="text-[10px] text-slate-400">ML: {Math.round(lead.ml_conversion_score)}% prob</div>
                          </div>
                        </div>
                      </td>

                      {/* Assigned Rep */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {lead.assigned_rep_name ? (
                          <div>
                            <span className="font-semibold text-slate-800">{lead.assigned_rep_name}</span>
                            <span className="block text-[10px] text-slate-400">Territory Specialist</span>
                          </div>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-rose-50 text-rose-700 border border-rose-200">
                            Unassigned
                          </span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {lead.is_duplicate ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                            Duplicate Flagged
                          </span>
                        ) : (
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium ${
                            lead.status === 'Converted'
                              ? 'bg-teal-100 text-teal-800'
                              : lead.status === 'Assigned'
                                ? 'bg-blue-100 text-blue-800'
                                : lead.status === 'Qualified'
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-slate-100 text-slate-700'
                          }`}>
                            {lead.status}
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3.5 whitespace-nowrap text-right space-x-1.5">
                        
                        {/* Log Field Detailing Visit Button */}
                        <button
                          onClick={() => onOpenFieldVisitModal && onOpenFieldVisitModal(lead)}
                          className="inline-flex items-center p-1.5 rounded-lg text-emerald-700 hover:text-emerald-800 hover:bg-emerald-50 border border-emerald-200 transition-colors"
                          title="Log Doctor Detailing Call / Visit (UCPMP Compliant)"
                        >
                          <Stethoscope className="h-3.5 w-3.5" />
                        </button>

                        {/* View Lead Details & XAI */}
                        <button
                          onClick={() => onSelectLead(lead)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
                          title="View Lead Details & Explainable AI Score"
                        >
                          <Eye className="h-4 w-4" />
                        </button>

                        {/* Assign Button */}
                        {currentRole === 'Sales Rep' ? (
                          <span 
                            className="inline-flex items-center px-2 py-1 text-xs font-medium rounded-lg bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed select-none"
                            title="Manual lead reassignment is restricted for Field Sales Reps (Manager authorization required)"
                          >
                            <Lock className="h-3 w-3 mr-1 text-slate-400" />
                            {lead.assigned_rep_name ? 'Assigned' : 'Unassigned'}
                          </span>
                        ) : (
                          <button
                            onClick={() => onOpenAssignModal(lead)}
                            className="inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition-colors"
                            title="Smart Rep Assignment Engine"
                          >
                            <UserCheck className="h-3.5 w-3.5 mr-1" />
                            {lead.assigned_rep_name ? 'Reassign' : 'Assign'}
                          </button>
                        )}

                        {/* Convert to Opp */}
                        {lead.status !== 'Converted' && !lead.is_duplicate && (
                          <button
                            onClick={() => onConvertToOpp(lead.id)}
                            className="inline-flex items-center px-2.5 py-1 text-xs font-semibold rounded-lg bg-slate-900 text-white hover:bg-slate-800 transition-colors"
                            title="Accelerate into Active Opportunity"
                          >
                            <TrendingUp className="h-3.5 w-3.5 mr-1" />
                            Convert
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
