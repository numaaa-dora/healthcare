const API_BASE = '/api';

async function parseApiResponse(res, fallbackMessage) {
  const rawText = await res.text();
  let data = null;

  if (rawText) {
    try {
      data = JSON.parse(rawText);
    } catch {
      if (!res.ok) {
        const snippet = rawText.replace(/<[^>]+>/g, ' ').trim().slice(0, 140);
        throw new Error(snippet ? `${fallbackMessage} (HTTP ${res.status}: ${snippet})` : `${fallbackMessage} (HTTP ${res.status})`);
      }
      throw new Error(`Unexpected non-JSON response from server (HTTP ${res.status}).`);
    }
  }

  if (!res.ok) {
    throw new Error(data?.detail || data?.message || `${fallbackMessage} (HTTP ${res.status})`);
  }

  return data ?? {};
}

export const api = {
  // Leads
  getLeads: async (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v && v !== 'All') query.append(k, v);
    });
    const res = await fetch(`${API_BASE}/leads?${query.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch leads');
    return res.json();
  },

  getLead: async (id) => {
    const res = await fetch(`${API_BASE}/leads/${id}`);
    if (!res.ok) throw new Error('Failed to fetch lead');
    return res.json();
  },

  createLead: async (data) => {
    const res = await fetch(`${API_BASE}/leads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to create lead');
    return res.json();
  },

  parseText: async (raw_text) => {
    const res = await fetch(`${API_BASE}/leads/parse-text`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ raw_text })
    });
    if (!res.ok) throw new Error('Failed to parse text');
    return res.json();
  },

  bulkUploadLeads: async (formData) => {
    const res = await fetch(`${API_BASE}/leads/bulk-upload`, {
      method: 'POST',
      body: formData
    });
    if (!res.ok) throw new Error('Bulk upload failed');
    return res.json();
  },

  resolveDuplicate: async (id, action, primaryLeadId = null) => {
    const res = await fetch(`${API_BASE}/leads/${id}/resolve-duplicate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, primary_lead_id: primaryLeadId })
    });
    if (!res.ok) throw new Error('Failed to resolve duplicate');
    return res.json();
  },

  convertToOpportunity: async (id) => {
    const res = await fetch(`${API_BASE}/leads/${id}/convert`, {
      method: 'POST'
    });
    if (!res.ok) throw new Error('Failed to convert to opportunity');
    return res.json();
  },

  // Assignment
  getRepresentatives: async (territory, specialty) => {
    const query = new URLSearchParams();
    if (territory && territory !== 'All') query.append('territory', territory);
    if (specialty && specialty !== 'All') query.append('specialty', specialty);
    const res = await fetch(`${API_BASE}/assignment/representatives?${query.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch representatives');
    return res.json();
  },

  getRecommendations: async (leadId) => {
    const res = await fetch(`${API_BASE}/assignment/recommendations/${leadId}`);
    if (!res.ok) throw new Error('Failed to fetch recommendations');
    return res.json();
  },

  assignRepresentative: async (leadId, payload) => {
    const res = await fetch(`${API_BASE}/assignment/${leadId}/assign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Failed to assign representative');
    return res.json();
  },

  // Opportunities
  getOpportunities: async (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== 'All') query.append(k, v);
    });
    const res = await fetch(`${API_BASE}/opportunities?${query.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch opportunities');
    return res.json();
  },

  getOpportunity: async (id) => {
    const res = await fetch(`${API_BASE}/opportunities/${id}`);
    if (!res.ok) throw new Error('Failed to fetch opportunity');
    return res.json();
  },

  updateOpportunityStage: async (id, stage, notes = '', actorRole = 'Sales Rep', actorName = 'Representative') => {
    const res = await fetch(`${API_BASE}/opportunities/${id}/stage`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ stage, notes, actor_role: actorRole, actor_name: actorName })
    });
    if (!res.ok) throw new Error('Failed to update stage');
    return res.json();
  },

  getOpportunityBrief: async (id, tone = 'scientific') => {
    const res = await fetch(`${API_BASE}/opportunities/${id}/brief?tone=${tone}`);
    if (!res.ok) throw new Error('Failed to fetch opportunity brief');
    return res.json();
  },

  chatWithCopilot: async (query, leadId = null, oppId = null, context = '') => {
    const res = await fetch(`${API_BASE}/opportunities/copilot-chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, lead_id: leadId, opportunity_id: oppId, context })
    });
    if (!res.ok) throw new Error('Copilot query failed');
    return res.json();
  },

  // Analytics
  getDashboardAnalytics: async () => {
    const res = await fetch(`${API_BASE}/analytics/dashboard`);
    if (!res.ok) throw new Error('Failed to fetch dashboard metrics');
    return res.json();
  },

  // Compliance
  getAuditLogs: async (entityType = null, action = null) => {
    const query = new URLSearchParams();
    if (entityType && entityType !== 'All') query.append('entity_type', entityType);
    if (action && action !== 'All') query.append('action', action);
    const res = await fetch(`${API_BASE}/compliance/audit-logs?${query.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch audit logs');
    return res.json();
  },

  createAuditLog: async (payload) => {
    try {
      const res = await fetch(`${API_BASE}/compliance/audit-logs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) return await res.json();
    } catch (e) {
      console.warn('Backend audit log save note:', e);
    }
  },

  getComplianceMetrics: async () => {
    const res = await fetch(`${API_BASE}/compliance/metrics`);
    if (!res.ok) throw new Error('Failed to fetch compliance metrics');
    return res.json();
  },

  getNotifications: async (role = null) => {
    const query = new URLSearchParams();
    if (role && role !== 'All') query.append('recipient_role', role);
    const res = await fetch(`${API_BASE}/compliance/notifications?${query.toString()}`);
    if (!res.ok) throw new Error('Failed to fetch notifications');
    return res.json();
  },

  markNotificationRead: async (id) => {
    const res = await fetch(`${API_BASE}/compliance/notifications/${id}/read`, {
      method: 'PATCH'
    });
    return res.json();
  },

  // Auth & Roles
  getAuthProfiles: async () => {
    const res = await fetch(`${API_BASE}/auth/profiles`);
    if (!res.ok) throw new Error('Failed to fetch auth profiles');
    return res.json();
  },

  login: async (email, role = null) => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, role })
    });
    if (!res.ok) throw new Error('Authentication failed');
    return res.json();
  },

  // 2-Step Gmail OTP Authentication
  sendOtp: async (email, userName = '') => {
    const res = await fetch(`${API_BASE}/auth/send-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, userName })
    });
    return parseApiResponse(res, 'Failed to dispatch verification code');
  },

  verifyOtp: async (email, otp) => {
    const res = await fetch(`${API_BASE}/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp })
    });
    return parseApiResponse(res, 'Verification code failed');
  },

  // Field Detailing Interactions & Samples
  logInteraction: async (leadId, data) => {
    const res = await fetch(`${API_BASE}/leads/${leadId}/interactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Failed to log field detailing visit');
    return res.json();
  },

  getInteractions: async (leadId) => {
    const res = await fetch(`${API_BASE}/leads/${leadId}/interactions`);
    if (!res.ok) throw new Error('Failed to fetch field interactions');
    return res.json();
  },

  getSamplesAudit: async () => {
    const res = await fetch(`${API_BASE}/compliance/samples-audit`);
    if (!res.ok) throw new Error('Failed to fetch sample distributions audit');
    return res.json();
  },

  validateOutreach: async (payload) => {
    const res = await fetch(`${API_BASE}/compliance/validate-outreach`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Validation request failed');
    return res.json();
  }
};
