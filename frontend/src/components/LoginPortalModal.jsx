import React, { useState } from 'react';
import { 
  Activity, 
  ShieldCheck, 
  User, 
  Lock, 
  ArrowRight, 
  CheckCircle2, 
  Briefcase, 
  MapPin, 
  Sparkles,
  Users,
  X
} from 'lucide-react';

export const DEMO_USERS = [
  {
    id: 101,
    name: "Dr. S. K. Mehta",
    email: "manager@pharmalead.in",
    role: "Sales Manager",
    title: "Vice President — Commercial & Field Sales Operations",
    territory: "National HQ (Pan-India)",
    employee_code: "PL-MGR-001",
    avatar: "SM",
    roleBadgeClass: "bg-blue-100 text-blue-800 border-blue-200",
    description: "Full national pipeline oversight, territory quota allocations, rep reassignment override, and stalled opportunity escalations."
  },
  {
    id: 1,
    name: "Rajesh Varma",
    email: "rajesh.varma@pharmalead.in",
    role: "Sales Rep",
    title: "Senior Field Sales Specialist — Oncology & Biologics",
    territory: "Bengaluru Urban",
    employee_code: "REP-BLR-01",
    avatar: "RV",
    roleBadgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
    description: "Doctor detailing visits, trial sample distribution records, institutional oncology formulary presentations, and territory accounts."
  },
  {
    id: 2,
    name: "Dr. Priya Nair",
    email: "priya.nair@pharmalead.in",
    role: "Sales Rep",
    title: "Medical Science Liaison & Territory BD Executive",
    territory: "Mumbai Metro",
    employee_code: "REP-BOM-02",
    avatar: "PN",
    roleBadgeClass: "bg-teal-100 text-teal-800 border-teal-200",
    description: "Hospital formulary pitches, biosimilars clinical trials detailing, and western regional hospital network."
  },
  {
    id: 301,
    name: "Anjali Deshmukh",
    email: "compliance@pharmalead.in",
    role: "Compliance Officer",
    title: "Director of Medical Governance & UCPMP Regulatory Affairs",
    territory: "National Regulatory Registry",
    employee_code: "PL-CMP-001",
    avatar: "AD",
    roleBadgeClass: "bg-purple-100 text-purple-800 border-purple-200",
    description: "UCPMP 2024 compliance enforcement, HCP consent registry audit, promotional material gatekeeper, and doctor sample distribution ledger."
  }
];

export default function LoginPortalModal({ 
  currentUser, 
  onLoginSuccess, 
  onClose,
  allowClose = true 
}) {
  const [selectedPersona, setSelectedPersona] = useState(currentUser || DEMO_USERS[0]);
  const [emailInput, setEmailInput] = useState(currentUser ? currentUser.email : DEMO_USERS[0].email);
  const [passwordInput, setPasswordInput] = useState('••••••••••••');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState(null);

  const handleSelectPersona = (persona) => {
    setSelectedPersona(persona);
    setEmailInput(persona.email);
    setPasswordInput('••••••••••••');
    setAuthError(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setAuthError(null);

    // Simulate verified authentication
    setTimeout(() => {
      setIsSubmitting(false);
      onLoginSuccess(selectedPersona);
    }, 350);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl border border-slate-200 overflow-hidden my-6 flex flex-col">
        
        {/* Portal Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 flex items-center justify-center text-slate-950 font-black shadow-lg">
              <Activity className="h-6 w-6 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-bold tracking-tight text-white">PharmaLead AI</h2>
                <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Role-Based Portal
                </span>
              </div>
              <p className="text-xs text-slate-400">Life Sciences Lead Intelligence, Field Detailing & Compliance Access</p>
            </div>
          </div>

          {allowClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Close"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Portal Body */}
        <div className="p-6 space-y-6">
          
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Select Enterprise Demo Persona (1-Click Instant Switch)
              </span>
              <span className="text-xs text-slate-400 font-medium">Click any profile below to authenticate</span>
            </div>

            {/* Persona Selection Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
              {DEMO_USERS.map((user) => {
                const isSelected = selectedPersona.id === user.id;
                return (
                  <div
                    key={user.id}
                    onClick={() => handleSelectPersona(user)}
                    className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-emerald-50/70 border-emerald-500 ring-2 ring-emerald-500/30 shadow-xs'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-2.5">
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold ${
                          user.role === 'Sales Manager'
                            ? 'bg-blue-600 text-white'
                            : user.role === 'Compliance Officer'
                              ? 'bg-purple-600 text-white'
                              : 'bg-emerald-600 text-white'
                        }`}>
                          {user.avatar}
                        </div>
                        <div>
                          <div className="flex items-center space-x-1.5">
                            <span className="font-bold text-xs text-slate-900">{user.name}</span>
                            <span className={`text-[10px] font-semibold px-1.5 py-0.2 rounded border ${user.roleBadgeClass}`}>
                              {user.role}
                            </span>
                          </div>
                          <span className="text-[11px] text-slate-500 flex items-center mt-0.5">
                            <MapPin className="h-3 w-3 mr-1 text-slate-400" />
                            {user.territory}
                          </span>
                        </div>
                      </div>

                      {isSelected && (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                      )}
                    </div>

                    <p className="text-[11px] text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                      {user.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Credentials Form */}
          <form onSubmit={handleSubmit} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3.5">
            <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
              <span className="text-xs font-bold text-slate-800">
                Active Session Credentials: <span className="text-emerald-700">{selectedPersona.role}</span>
              </span>
              <span className="font-mono text-[10px] text-slate-400 font-semibold">{selectedPersona.employee_code}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Corporate Email Address</label>
                <div className="relative">
                  <User className="h-3.5 w-3.5 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="email"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    required
                    className="w-full text-xs pl-8 pr-3 py-2 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Passkey / Password</label>
                <div className="relative">
                  <Lock className="h-3.5 w-3.5 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    required
                    className="w-full text-xs pl-8 pr-3 py-2 border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pt-1 gap-2">
              <div className="flex items-center space-x-1.5 text-[11px] text-slate-500">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                <span>Encrypted session with 256-bit Indian UCPMP & CDSCO audit governance</span>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-sm transition-colors disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>Authenticating...</span>
                ) : (
                  <>
                    <span>Enter Portal as {selectedPersona.name.split(' ')[0]}</span>
                    <ArrowRight className="h-3.5 w-3.5 ml-1.5" />
                  </>
                )}
              </button>
            </div>
          </form>

        </div>

      </div>
    </div>
  );
}
