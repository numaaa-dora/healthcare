import React, { useState } from 'react';
import { 
  PlusCircle, 
  UploadCloud, 
  FileText, 
  Sparkles, 
  CheckCircle, 
  AlertCircle, 
  HelpCircle,
  Terminal,
  ArrowRight,
  ShieldCheck,
  Building,
  UserCheck,
  Mic,
  Volume2
} from 'lucide-react';
import { api } from '../services/api';

const VOICE_TRANSCRIPT_SAMPLE = `"This is Rajesh Varma from the Bengaluru territory. I just met Dr. Priya Raghavan, 
she's the Head of Medical Oncology at Kidwai Memorial Institute of Oncology. 
She's interested in our PD-L1 inhibitor pembrolizumab biosimilar for their advanced NSCLC protocol. 
They currently use imported originators and are looking at cost-effective alternatives.
Her direct number is 98451-78234, email is priya.raghavan@kidwai.karnataka.gov.in.
Estimated annual consumption is about 60 lakhs.
She wants a clinical trial dossier and formulary comparison by next week.
This is a government hospital so only scientific communication is allowed, no promotional material."`;

export default function LeadCaptureView({ onLeadCreated, onNavigateQueue, currentUser }) {
  const [activeMode, setActiveMode] = useState('form'); // 'form', 'csv', 'nlp', 'webhook'
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState(null);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    designation: 'Senior Consultant',
    organization_name: '',
    org_type: 'Hospital',
    department: 'Medical Oncology',
    therapeutic_area: 'Oncology',
    email: '',
    phone: '',
    city: 'Bengaluru',
    state: 'Karnataka',
    territory: 'Bengaluru Urban',
    lead_source: 'Web Form',
    source_campaign: 'Institutional Inquiry',
    estimated_value_inr: 2500000,
    purchase_intent: 'Demo Request',
    purchase_timeline_months: 3,
    engagement_level: 'High',
    consent_opt_in: true,
    promotional_allowed: true,
    inquiry_text: ''
  });

  // NLP Text Parser State
  const [pastedText, setPastedText] = useState(
    `Dr. Arvind Swaminathan, Director of Oncology
Manipal Hospital Bengaluru (Old Airport Road)
Phone: +91-98801-44120
Email: a.swaminathan@manipalhospitals.com
Inquiry: Looking for product demo and formulary pricing for monoclonal antibody regimens and diagnostic kits. Estimated annual budget approx 45 Lakhs INR.`
  );
  const [nlpPreview, setNlpPreview] = useState(null);

  // Voice Fill State
  const [voiceFilling, setVoiceFilling] = useState(false);
  const [voiceFilled, setVoiceFilled] = useState(false);

  // CSV Upload State
  const [csvFile, setCsvFile] = useState(null);
  const [bulkResult, setBulkResult] = useState(null);

  // Handle standard form submit
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage(null);
    try {
      const created = await api.createLead(formData);
      setMessage({
        type: 'success',
        text: `Lead ${created.lead_code} successfully registered and scored! Score: ${created.qualification_score}/100 (${created.qualification_tier})`,
        data: created
      });
      if (onLeadCreated) onLeadCreated(created);
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Failed to capture lead' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle NLP parsing
  const handleParseText = async () => {
    if (!pastedText.trim()) return;
    setIsSubmitting(true);
    setMessage(null);
    try {
      const result = await api.parseText(pastedText);
      setNlpPreview(result);
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Failed to parse unstructured text' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApplyNlpToForm = () => {
    if (!nlpPreview) return;
    setFormData(prev => ({
      ...prev,
      ...nlpPreview.extracted_data
    }));
    setActiveMode('form');
  };

  // Handle CSV upload
  const handleCsvUpload = async () => {
    if (!csvFile) return;
    setIsSubmitting(true);
    setMessage(null);
    try {
      const fd = new FormData();
      fd.append('file', csvFile);
      const res = await api.bulkUploadLeads(fd);
      setBulkResult(res);
      setMessage({
        type: 'success',
        text: `Bulk import completed! ${res.clean_leads_imported} clean leads imported, ${res.duplicates_detected} duplicates flagged for manager review.`
      });
      if (onLeadCreated) onLeadCreated();
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'CSV bulk upload failed' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Simulate Voice Note Fill
  const handleVoiceFill = () => {
    setVoiceFilling(true);
    
    // Simulate transcription delay
    setTimeout(() => {
      setFormData({
        name: 'Dr. Priya Raghavan',
        designation: 'Head of Medical Oncology',
        organization_name: 'Kidwai Memorial Institute of Oncology',
        org_type: 'Hospital',
        department: 'Medical Oncology',
        therapeutic_area: 'Oncology',
        email: 'priya.raghavan@kidwai.karnataka.gov.in',
        phone: '+91-98451-78234',
        city: 'Bengaluru',
        state: 'Karnataka',
        territory: 'Bengaluru Urban',
        lead_source: 'Field Visit',
        source_campaign: 'Voice Note — Field Capture',
        estimated_value_inr: 6000000,
        purchase_intent: 'Quotation Request',
        purchase_timeline_months: 1,
        engagement_level: 'High',
        consent_opt_in: true,
        promotional_allowed: false,
        inquiry_text: 'Interested in PD-L1 inhibitor pembrolizumab biosimilar for advanced NSCLC protocol. Currently using imported originators, seeking cost-effective alternatives. Requires clinical trial dossier and formulary comparison. Government hospital — scientific communication only.'
      });

      setVoiceFilling(false);
      setVoiceFilled(true);
      setMessage({
        type: 'success',
        text: 'Voice note transcribed and auto-populated! AI Qualification Score: 82/100 (Hot Lead). Review the form and submit.',
        data: null
      });
    }, 2000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      
      {/* View Title */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">Intelligent Lead Capture & Multi-Channel Intake</h2>
          <p className="text-xs text-slate-500 mt-1">
            Consolidate leads from web forms, event registrations, distributor rosters, or unstructured card scans with automated XAI qualification.
          </p>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs font-medium">
          <button
            onClick={() => setActiveMode('form')}
            className={`px-3 py-1.5 rounded-md transition-colors ${activeMode === 'form' ? 'bg-white shadow-sm text-slate-900 font-semibold' : 'text-slate-600 hover:text-slate-900'}`}
          >
            Web Intake Form
          </button>
          <button
            onClick={() => setActiveMode('nlp')}
            className={`px-3 py-1.5 rounded-md transition-colors ${activeMode === 'nlp' ? 'bg-white shadow-sm text-slate-900 font-semibold' : 'text-slate-600 hover:text-slate-900'}`}
          >
            Card / Text Parser
          </button>
          <button
            onClick={() => setActiveMode('csv')}
            className={`px-3 py-1.5 rounded-md transition-colors ${activeMode === 'csv' ? 'bg-white shadow-sm text-slate-900 font-semibold' : 'text-slate-600 hover:text-slate-900'}`}
          >
            Bulk CSV Upload
          </button>
          <button
            onClick={() => setActiveMode('webhook')}
            className={`px-3 py-1.5 rounded-md transition-colors ${activeMode === 'webhook' ? 'bg-white shadow-sm text-slate-900 font-semibold' : 'text-slate-600 hover:text-slate-900'}`}
          >
            CRM / Webhook API
          </button>
        </div>
      </div>

      {/* Global Status Message */}
      {message && (
        <div className={`p-4 rounded-xl text-xs flex items-start space-x-3 border ${
          message.type === 'success' 
            ? 'bg-emerald-50 text-emerald-900 border-emerald-200' 
            : 'bg-rose-50 text-rose-900 border-rose-200'
        }`}>
          {message.type === 'success' ? (
            <CheckCircle className="h-5 w-5 text-emerald-600 flex-shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="h-5 w-5 text-rose-600 flex-shrink-0 mt-0.5" />
          )}
          <div className="flex-1">
            <p className="font-semibold">{message.text}</p>
            {message.data && message.data.is_duplicate && (
              <p className="mt-1 text-amber-800 font-medium">
                Note: Flagged as potential duplicate ({message.data.duplicate_reason}). Assigned to duplicate review queue.
              </p>
            )}
            {onNavigateQueue && (
              <button
                onClick={onNavigateQueue}
                className="mt-2 inline-flex items-center text-xs font-bold underline hover:opacity-80"
              >
                Go to Lead Queue & Smart Assignment <ArrowRight className="h-3 w-3 ml-1" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* MODE 1: Interactive Form */}
      {activeMode === 'form' && (
        <form onSubmit={handleFormSubmit} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-6">
          
          {/* Quick Voice Fill Action Card */}
          <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-slate-50 p-4 rounded-xl border border-emerald-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-emerald-600 text-white rounded-xl shadow-sm flex-shrink-0">
                <Mic className="h-5 w-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-emerald-950 uppercase tracking-wider flex items-center space-x-1.5">
                  <span>AI Voice-to-Lead Quick Fill</span>
                  <span className="px-1.5 py-0.2 text-[9px] bg-emerald-200 text-emerald-900 rounded font-semibold">Field Rep Mode</span>
                </h4>
                <p className="text-xs text-emerald-800 mt-0.5">
                  Simulate voice dictation from a field hospital visit (e.g., Dr. Priya Raghavan, Kidwai Oncology) to auto-populate fields & calculate ML score.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleVoiceFill}
              disabled={voiceFilling}
              className="inline-flex items-center px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors whitespace-nowrap disabled:opacity-50"
            >
              {voiceFilling ? (
                <>
                  <Volume2 className="h-3.5 w-3.5 mr-1.5 animate-pulse text-emerald-200" />
                  Transcribing Voice...
                </>
              ) : (
                <>
                  <Mic className="h-3.5 w-3.5 mr-1.5" />
                  Simulate Voice Note Fill
                </>
              )}
            </button>
          </div>

          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">Prospect & Healthcare Organization Profile</h3>
            <p className="text-xs text-slate-500">Provide official institutional and clinical contact details.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Contact Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Dr. Sudhir Chandra"
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Designation / Role</label>
              <input
                type="text"
                value={formData.designation}
                onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                placeholder="e.g. Head of Cardiology, Purchase Officer"
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Healthcare Organization *</label>
              <input
                type="text"
                required
                value={formData.organization_name}
                onChange={(e) => setFormData({ ...formData, organization_name: e.target.value })}
                placeholder="e.g. Apollo Hospitals / Dr Lal PathLabs"
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Organization Category</label>
              <select
                value={formData.org_type}
                onChange={(e) => setFormData({ ...formData, org_type: e.target.value })}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Hospital">Hospital (Multispecialty / Super-Specialty)</option>
                <option value="Diagnostic Lab">Diagnostic Laboratory Chain</option>
                <option value="Clinic">Specialty Clinic</option>
                <option value="Distributor">Pharma & Surgical Distributor</option>
                <option value="Research Institute">Research / Academic Institute</option>
                <option value="Pharmacy">Retail / Hospital Pharmacy</option>
                <option value="Healthcare Organization">Healthcare Organization / NGO</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Therapeutic Domain *</label>
              <select
                value={formData.therapeutic_area}
                onChange={(e) => setFormData({ ...formData, therapeutic_area: e.target.value })}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Oncology">Oncology (Biologics & Chemotherapy)</option>
                <option value="Cardiology">Cardiology (Stents & Interventions)</option>
                <option value="Diagnostics">Diagnostics & In-Vitro Reagents</option>
                <option value="Vaccines">Vaccines & Biologicals</option>
                <option value="Nephrology">Nephrology & Dialysis</option>
                <option value="Neurology">Neurology & Neuro-Critical Care</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
              <input
                type="text"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                placeholder="e.g. Department of Molecular Pathology"
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="e.g. procurement@institution.com"
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="e.g. +91-9845012345"
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Geographic Territory</label>
              <select
                value={formData.territory}
                onChange={(e) => setFormData({ ...formData, territory: e.target.value })}
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="Bengaluru Urban">Bengaluru Urban (Karnataka)</option>
                <option value="Mumbai Metro">Mumbai Metro (Maharashtra)</option>
                <option value="Delhi NCR">Delhi NCR (Delhi / Haryana / UP)</option>
                <option value="Hyderabad">Hyderabad (Telangana)</option>
                <option value="Chennai">Chennai (Tamil Nadu)</option>
                <option value="Ahmedabad">Ahmedabad (Gujarat)</option>
                <option value="Pune">Pune (Maharashtra)</option>
              </select>
            </div>

          </div>

          <div className="border-t border-slate-100 pt-4">
            <h3 className="text-sm font-bold text-slate-900 mb-2">Commercial Intent & UCPMP Consent</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Purchase Intent Type</label>
                <select
                  value={formData.purchase_intent}
                  onChange={(e) => setFormData({ ...formData, purchase_intent: e.target.value })}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="Demo Request">Demo Request (High Clinical Intent)</option>
                  <option value="Quotation Request">Quotation Request (Commercial Pricing)</option>
                  <option value="Tender/RFP">Tender / Institutional RFP</option>
                  <option value="Product Inquiry">Product Inquiry (Scientific Literature)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Estimated Budget (INR)</label>
                <input
                  type="number"
                  value={formData.estimated_value_inr}
                  onChange={(e) => setFormData({ ...formData, estimated_value_inr: parseFloat(e.target.value) || 0 })}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <span className="text-[10px] text-slate-500">
                  Approx ₹{(formData.estimated_value_inr / 100000).toFixed(1)} Lakhs
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Procurement Timeline</label>
                <select
                  value={formData.purchase_timeline_months}
                  onChange={(e) => setFormData({ ...formData, purchase_timeline_months: parseInt(e.target.value) || 3 })}
                  className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value={1}>Immediate (Within 30 Days)</option>
                  <option value={2}>Within 60 Days</option>
                  <option value={3}>Next Quarter (90 Days)</option>
                  <option value={6}>FY Planning (6+ Months)</option>
                </select>
              </div>
            </div>

            {/* In-depth Inquiry Text */}
            <div className="mt-4">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Clinical Inquiry & Specification Details</label>
              <textarea
                rows={2}
                value={formData.inquiry_text}
                onChange={(e) => setFormData({ ...formData, inquiry_text: e.target.value })}
                placeholder="Specific molecule formulation requirements, analyzer throughput demands, or committee requirements..."
                className="w-full text-xs px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Compliance & Consent Checkboxes */}
            <div className="mt-4 p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
              <div className="flex items-start space-x-2">
                <input
                  type="checkbox"
                  id="consent_opt_in"
                  checked={formData.consent_opt_in}
                  onChange={(e) => setFormData({ ...formData, consent_opt_in: e.target.checked })}
                  className="mt-0.5 rounded text-emerald-600 focus:ring-emerald-500 h-4 w-4"
                />
                <label htmlFor="consent_opt_in" className="text-xs text-slate-700 font-medium">
                  HCP / Institutional Consent: Explicit permission granted to receive scientific product information under Indian UCPMP norms.
                </label>
              </div>

              <div className="flex items-start space-x-2">
                <input
                  type="checkbox"
                  id="promotional_allowed"
                  checked={formData.promotional_allowed}
                  onChange={(e) => setFormData({ ...formData, promotional_allowed: e.target.checked })}
                  className="mt-0.5 rounded text-emerald-600 focus:ring-emerald-500 h-4 w-4"
                />
                <label htmlFor="promotional_allowed" className="text-xs text-slate-700 font-medium">
                  Commercial Communications: Authorized to receive price lists, formulary contracts, and commercial distributor terms.
                </label>
              </div>
            </div>

          </div>

          <div className="flex justify-between items-center pt-2">
            {/* Simulate Voice Note Fill Button */}
            <button
              type="button"
              onClick={handleVoiceFill}
              disabled={voiceFilling}
              className="inline-flex items-center px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors disabled:opacity-50"
            >
              {voiceFilling ? (
                <>
                  <Volume2 className="h-4 w-4 mr-1.5 animate-pulse text-emerald-400" />
                  Transcribing Voice Note...
                </>
              ) : voiceFilled ? (
                <>
                  <CheckCircle className="h-4 w-4 mr-1.5 text-emerald-400" />
                  Voice Fill Applied — Review & Submit
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4 mr-1.5 text-emerald-400" />
                  Simulate Voice Note Fill
                </>
              )}
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors disabled:opacity-50"
            >
              {isSubmitting ? 'Evaluating ML Score...' : 'Submit Lead & Run AI Qualification'}
            </button>
          </div>

          {/* Voice Transcript Preview (shown after voice fill) */}
          {voiceFilled && (
            <div className="mt-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
              <div className="flex items-center space-x-2 mb-2">
                <Mic className="h-4 w-4 text-slate-500" />
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Source Voice Transcript</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-semibold">AI Qualification: 82/100 (Hot)</span>
              </div>
              <p className="text-[11px] text-slate-600 italic leading-relaxed whitespace-pre-wrap">{VOICE_TRANSCRIPT_SAMPLE}</p>
            </div>
          )}

        </form>
      )}

      {/* MODE 2: Card & Text NLP Parser */}
      {activeMode === 'nlp' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-5">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Unstructured Card & Meeting Note Parser</h3>
            <p className="text-xs text-slate-500">
              Paste medical conference notes, transcribed emails, WhatsApp inquiries, or OCR business card text.
            </p>
          </div>

          <div>
            <textarea
              rows={6}
              value={pastedText}
              onChange={(e) => setPastedText(e.target.value)}
              placeholder="Paste unstructured HCP details here..."
              className="w-full text-xs font-mono p-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex items-center justify-between">
            <button
              onClick={handleParseText}
              disabled={isSubmitting}
              className="inline-flex items-center px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors"
            >
              <Sparkles className="h-4 w-4 mr-1.5 text-emerald-400" />
              {isSubmitting ? 'Extracting Entities...' : 'Run NLP Entity Extraction'}
            </button>
            <span className="text-xs text-slate-400">Regex + Entity Heuristics + Clinical Domain Prior</span>
          </div>

          {/* Extracted Preview */}
          {nlpPreview && (
            <div className="mt-4 p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Extracted Structured Lead Profile
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                  Predicted Score: {nlpPreview.preview_score.qualification_score}/100 ({nlpPreview.preview_score.qualification_tier})
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="bg-white p-2.5 rounded border border-slate-200">
                  <span className="text-slate-400 block text-[10px]">Contact</span>
                  <span className="font-semibold text-slate-800">{nlpPreview.extracted_data.name}</span>
                </div>
                <div className="bg-white p-2.5 rounded border border-slate-200">
                  <span className="text-slate-400 block text-[10px]">Organization</span>
                  <span className="font-semibold text-slate-800">{nlpPreview.extracted_data.organization_name}</span>
                </div>
                <div className="bg-white p-2.5 rounded border border-slate-200">
                  <span className="text-slate-400 block text-[10px]">Therapeutic Area</span>
                  <span className="font-semibold text-slate-800">{nlpPreview.extracted_data.therapeutic_area}</span>
                </div>
                <div className="bg-white p-2.5 rounded border border-slate-200">
                  <span className="text-slate-400 block text-[10px]">Territory</span>
                  <span className="font-semibold text-slate-800">{nlpPreview.extracted_data.territory}</span>
                </div>
                <div className="bg-white p-2.5 rounded border border-slate-200">
                  <span className="text-slate-400 block text-[10px]">Phone</span>
                  <span className="font-semibold text-slate-800">{nlpPreview.extracted_data.phone || 'N/A'}</span>
                </div>
                <div className="bg-white p-2.5 rounded border border-slate-200">
                  <span className="text-slate-400 block text-[10px]">Email</span>
                  <span className="font-semibold text-slate-800">{nlpPreview.extracted_data.email || 'N/A'}</span>
                </div>
                <div className="bg-white p-2.5 rounded border border-slate-200">
                  <span className="text-slate-400 block text-[10px]">Intent</span>
                  <span className="font-semibold text-slate-800">{nlpPreview.extracted_data.purchase_intent}</span>
                </div>
                <div className="bg-white p-2.5 rounded border border-slate-200">
                  <span className="text-slate-400 block text-[10px]">Estimated Value</span>
                  <span className="font-semibold text-slate-800">₹{(nlpPreview.extracted_data.estimated_value_inr / 100000).toFixed(1)} L</span>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={handleApplyNlpToForm}
                  className="inline-flex items-center px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg shadow-sm transition-colors"
                >
                  Load into Lead Intake Form
                  <ArrowRight className="h-4 w-4 ml-1.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 3: Bulk CSV Upload */}
      {activeMode === 'csv' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-5">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Bulk Healthcare Event & Campaign Ingestion</h3>
            <p className="text-xs text-slate-500">
              Upload spreadsheets from medical conferences, distributor registries, or webinar registrations.
            </p>
          </div>

          <div className="border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:bg-slate-50 transition-colors">
            <UploadCloud className="h-10 w-10 text-slate-400 mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-700">Choose a CSV file to import</p>
            <p className="text-[11px] text-slate-400 mt-1">Columns: name, organization_name, therapeutic_area, territory, phone, email, estimated_value_inr</p>
            
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setCsvFile(e.target.files[0])}
              className="mt-4 text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
            />
          </div>

          {csvFile && (
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200">
              <span className="text-xs font-medium text-slate-700">{csvFile.name} ({(csvFile.size / 1024).toFixed(1)} KB)</span>
              <button
                onClick={handleCsvUpload}
                disabled={isSubmitting}
                className="inline-flex items-center px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg transition-colors"
              >
                {isSubmitting ? 'Processing Batch...' : 'Start Ingestion & Deduplication'}
              </button>
            </div>
          )}

          {bulkResult && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs space-y-2">
              <p className="font-bold text-emerald-900">Batch Processing Summary</p>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-white p-2 rounded border border-emerald-100">
                  <span className="text-slate-500 text-[10px]">Total Processed</span>
                  <p className="font-bold text-slate-900">{bulkResult.total_processed}</p>
                </div>
                <div className="bg-white p-2 rounded border border-emerald-100">
                  <span className="text-emerald-600 text-[10px]">Clean Leads</span>
                  <p className="font-bold text-emerald-700">{bulkResult.clean_leads_imported}</p>
                </div>
                <div className="bg-white p-2 rounded border border-emerald-100">
                  <span className="text-amber-600 text-[10px]">Flagged Duplicates</span>
                  <p className="font-bold text-amber-700">{bulkResult.duplicates_detected}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODE 4: CRM / Webhook API Simulator */}
      {activeMode === 'webhook' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Enterprise CRM & Webhook API Endpoint</h3>
            <p className="text-xs text-slate-500">
              Integrate with Salesforce Health Cloud, Veeva CRM, or custom hospital landing pages via REST API.
            </p>
          </div>

          <div className="bg-slate-900 text-emerald-400 p-4 rounded-xl font-mono text-xs overflow-x-auto">
            <p className="text-slate-400 mb-2"># Webhook Ingestion Example</p>
            <p>POST /api/leads</p>
            <p>Content-Type: application/json</p>
            <pre className="mt-2 text-slate-200">{`{
  "name": "Dr. Arvind Swaminathan",
  "organization_name": "Manipal Hospital Bengaluru",
  "org_type": "Hospital",
  "therapeutic_area": "Oncology",
  "territory": "Bengaluru Urban",
  "estimated_value_inr": 4800000,
  "purchase_intent": "Demo Request",
  "consent_opt_in": true
}`}</pre>
          </div>

          <p className="text-xs text-slate-500">
            Every programmatic ingestion immediately runs through deduplication normalization, scikit-learn scoring, and territorial routing.
          </p>
        </div>
      )}

    </div>
  );
}
