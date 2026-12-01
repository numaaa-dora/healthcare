import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import DashboardView from './components/DashboardView';
import LeadCaptureView from './components/LeadCaptureView';
import LeadQueueView from './components/LeadQueueView';
import OpportunityPipelineView from './components/OpportunityPipelineView';
import ComplianceAuditView from './components/ComplianceAuditView';
import TenderFormularyView from './components/TenderFormularyView';
import LeadDetailModal from './components/LeadDetailModal';
import SmartAssignmentModal from './components/SmartAssignmentModal';
import FieldVisitModal from './components/FieldVisitModal';
import LoginScreen, { AUTHORIZED_USERS } from './components/LoginScreen';
import { api } from './services/api';

export default function App() {
  // Session User State — Requires verified login (no default mock login)
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('vitaqual_session_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [showLoginPortal, setShowLoginPortal] = useState(false);
  const [auditTrail, setAuditTrail] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Data States
  const [analytics, setAnalytics] = useState(null);
  const [leads, setLeads] = useState([]);
  const [opportunities, setOpportunities] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  // Modal States
  const [selectedLeadForDetail, setSelectedLeadForDetail] = useState(null);
  const [selectedLeadForAssign, setSelectedLeadForAssign] = useState(null);
  const [selectedLeadForFieldVisit, setSelectedLeadForFieldVisit] = useState(null);
  const [filterStalledInPipeline, setFilterStalledInPipeline] = useState(false);

  // Refetch when current user/role changes
  useEffect(() => {
    refreshAllData();
  }, [currentUser?.role, currentUser?.email]);

  const addAuditEntry = (entityType, action, actorRole, actorName, note) => {
    const entry = {
      id: `SES-${Date.now()}`,
      timestamp: new Date().toISOString(),
      entity_type: entityType,
      entity_name: actorName,
      action,
      actor_role: actorRole,
      actor_name: actorName,
      compliance_note: note,
      details: { event_source: 'session_portal', client_time: new Date().toISOString() }
    };
    setAuditTrail(prev => [entry, ...prev]);

    api.createAuditLog({
      entity_type: entityType,
      entity_name: actorName,
      action,
      actor_role: actorRole,
      actor_name: actorName,
      compliance_note: note,
      details: { event_source: 'session_portal', client_time: new Date().toISOString() }
    }).catch(() => {});

    return entry;
  };

  const handleLoginSuccess = (userProfile) => {
    setCurrentUser(userProfile);
    setShowLoginPortal(false);
    try {
      localStorage.setItem('vitaqual_session_user', JSON.stringify(userProfile));
    } catch (e) {}

    const is2fa = userProfile.method === '2fa_gmail_verified';
    addAuditEntry(
      'Session',
      is2fa ? 'Verified 2FA Gmail Login' : 'User Authenticated',
      userProfile.role,
      userProfile.name,
      is2fa
        ? `Verified 2FA Gmail Login: ${userProfile.name} (${userProfile.email}) successfully verified 2-step Gmail OTP. Session unlocked under UCPMP & 21 CFR Part 11.`
        : `${userProfile.name} signed into ${userProfile.role} session (${userProfile.territory || 'HQ'}) via ${userProfile.method === 'demo_quick_login' ? 'Quick Demo Login (2FA Bypassed)' : 'Direct Credentials'}.`
    );
  };

  const handleFailedLogin = (attemptedEmail, reason) => {
    const is2fa = reason && reason.includes('2FA');
    addAuditEntry(
      'Security & Compliance',
      is2fa ? 'Failed 2FA OTP Attempt' : 'Failed Login Attempt',
      'Unknown Actor',
      attemptedEmail || 'Unknown Account',
      is2fa
        ? `Failed 2FA OTP Attempt: Incorrect or expired 6-digit code entered for "${attemptedEmail}". Security event recorded.`
        : `Login attempt blocked for "${attemptedEmail}". Reason: ${reason}. Strict authentication policy enforced.`
    );
  };

  const handleLogout = () => {
    if (currentUser) {
      addAuditEntry('Session', 'User Sign-Out', currentUser.role, currentUser.name,
        `${currentUser.name} signed out from session.`);
    }
    try {
      localStorage.removeItem('vitaqual_session_user');
      localStorage.removeItem('vitaqual_session');
    } catch (e) {}
    setCurrentUser(null);
    setShowLoginPortal(false);
  };

  const refreshAllData = async () => {
    setLoading(true);
    try {
      const [analyticsData, leadsData, oppsData, notifsData] = await Promise.all([
        api.getDashboardAnalytics(),
        api.getLeads(),
        api.getOpportunities(),
        api.getNotifications(currentUser?.role || 'Sales Manager')
      ]);
      setAnalytics(analyticsData);
      setLeads(leadsData);
      setOpportunities(oppsData);
      setNotifications(notifsData);
    } catch (err) {
      console.error('Failed to load platform data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleNotificationRead = async (notifId) => {
    try {
      await api.markNotificationRead(notifId);
      setNotifications(prev => prev.map(n => n.id === notifId ? { ...n, is_read: true } : n));
    } catch (err) {
      console.error(err);
    }
  };

  const handleResolveDuplicate = async (leadId, action, primaryLeadId) => {
    await api.resolveDuplicate(leadId, action, primaryLeadId);
    refreshAllData();
  };

  const handleConvertToOpp = async (leadId) => {
    try {
      const res = await api.convertToOpportunity(leadId);
      alert(`Lead accelerated into active opportunity (${res.opportunity_code})!`);
      await refreshAllData();
      setActiveTab('pipeline');
    } catch (err) {
      alert(err.message || 'Conversion failed');
    }
  };

  // If user is not authenticated, require login with verified email and password
  if (!currentUser) {
    return (
      <LoginScreen
        onLogin={handleLoginSuccess}
        onFailedLogin={handleFailedLogin}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-900">
      
      {/* Top Application Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        onLogout={handleLogout}
        onOpenLoginPortal={() => setShowLoginPortal(true)}
        notifications={notifications}
        onNotificationRead={handleNotificationRead}
        onOpenNewLeadModal={() => setActiveTab('capture')}
      />

      {/* Main View Container — exactly the 5 requested tabs */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {loading && !analytics ? (
          <div className="py-24 text-center">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-600 mx-auto mb-4"></div>
            <p className="text-sm font-semibold text-slate-600">Initializing VitaQual AI Intelligence...</p>
          </div>
        ) : (
          <>
            {/* TAB 1: Overview & Forecasts */}
            {activeTab === 'dashboard' && (
              <DashboardView
                analytics={analytics}
                currentRole={currentUser?.role}
                currentUser={currentUser}
                onSelectLeadTab={() => setActiveTab('queue')}
                onSelectPipelineTab={(stalledOnly = false) => {
                  setFilterStalledInPipeline(stalledOnly);
                  setActiveTab('pipeline');
                }}
              />
            )}

            {/* TAB 2: Lead Capture & Enrichment */}
            {activeTab === 'capture' && (
              <LeadCaptureView
                onLeadCreated={() => {
                  refreshAllData();
                }}
                onNavigateQueue={() => setActiveTab('queue')}
                currentUser={currentUser}
              />
            )}

            {/* TAB 3: Lead Queue & Smart Routing */}
            {activeTab === 'queue' && (
              <LeadQueueView
                leads={leads}
                onSelectLead={(lead) => setSelectedLeadForDetail(lead)}
                onOpenAssignModal={(lead) => setSelectedLeadForAssign(lead)}
                onOpenFieldVisitModal={(lead) => setSelectedLeadForFieldVisit(lead)}
                onResolveDuplicate={handleResolveDuplicate}
                onConvertToOpp={handleConvertToOpp}
                currentRole={currentUser?.role}
                currentUser={currentUser}
              />
            )}

            {/* TAB 4: Opportunities & AI Copilot */}
            {activeTab === 'pipeline' && (
              <OpportunityPipelineView
                opportunities={opportunities}
                onOpportunityUpdated={() => refreshAllData()}
                initialFilterStalled={filterStalledInPipeline}
                currentRole={currentUser?.role}
                currentUser={currentUser}
                sessionAuditTrail={auditTrail}
                onAddAuditEntry={addAuditEntry}
                onOpenFieldVisitModal={(lead) => setSelectedLeadForFieldVisit(lead)}
              />
            )}

            {/* TAB 5: Tenders & Formulary */}
            {activeTab === 'tenders' && (
              <TenderFormularyView
                currentRole={currentUser?.role}
                currentUser={currentUser}
                opportunities={opportunities}
                onAddAuditEntry={addAuditEntry}
                onNavigatePipeline={() => setActiveTab('pipeline')}
              />
            )}

            {/* TAB 6: Compliance & Governance */}
            {activeTab === 'compliance' && (
              <ComplianceAuditView 
                currentRole={currentUser?.role}
                sessionAuditTrail={auditTrail}
                currentUser={currentUser}
              />
            )}
          </>
        )}

      </main>

      {/* 2-Step Gmail Verification & Role-Based Login Screen Modal */}
      {showLoginPortal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative w-full max-w-md my-auto">
            <LoginScreen
              onLogin={handleLoginSuccess}
              onFailedLogin={handleFailedLogin}
              onClose={() => setShowLoginPortal(false)}
            />
          </div>
        </div>
      )}

      {/* Field Detailing Visit & Doctor Call Logger Modal */}
      {selectedLeadForFieldVisit && (
        <FieldVisitModal
          lead={selectedLeadForFieldVisit}
          currentUser={currentUser}
          onClose={() => setSelectedLeadForFieldVisit(null)}
          onSuccess={() => {
            refreshAllData();
            addAuditEntry(
              'FieldSales',
              'Detailing Call Logged',
              currentUser?.role || 'Sales Rep',
              currentUser?.name || 'Field Representative',
              `Logged detailing visit and UCPMP compliance records for ${selectedLeadForFieldVisit.organization_name}.`
            );
          }}
        />
      )}

      {/* Lead Detail & XAI Breakdown Modal */}
      {selectedLeadForDetail && (
        <LeadDetailModal
          lead={selectedLeadForDetail}
          onClose={() => setSelectedLeadForDetail(null)}
          onOpenAssignModal={(lead) => {
            setSelectedLeadForDetail(null);
            setSelectedLeadForAssign(lead);
          }}
          onOpenFieldVisitModal={(lead) => {
            setSelectedLeadForDetail(null);
            setSelectedLeadForFieldVisit(lead);
          }}
          onResolveDuplicate={handleResolveDuplicate}
          onConvertToOpp={handleConvertToOpp}
          currentRole={currentUser?.role}
        />
      )}

      {/* Smart Representative Assignment Modal */}
      {selectedLeadForAssign && (
        <SmartAssignmentModal
          lead={selectedLeadForAssign}
          onClose={() => setSelectedLeadForAssign(null)}
          onAssigned={() => refreshAllData()}
          currentRole={currentUser?.role}
        />
      )}

      {/* Minimal Clean Light-Mode Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        <p>VitaQual AI · Life Sciences Enterprise Intelligence · 21 CFR Part 11 & UCPMP Compliant</p>
      </footer>

    </div>
  );
}
