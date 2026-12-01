import React, { useState, useEffect, useRef } from 'react';
import { 
  Activity, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  UserCheck, 
  Briefcase, 
  Scale, 
  ChevronRight, 
  ToggleLeft, 
  ToggleRight,
  AlertTriangle,
  KeyRound,
  UserPlus,
  CheckCircle2,
  Trash2,
  Sparkles,
  ArrowRight,
  User,
  MailCheck,
  Timer,
  RefreshCw,
  ArrowLeft,
  Key,
  X
} from 'lucide-react';
import { api } from '../services/api';

export const ROLE_PRESETS = {
  'Sales Manager': {
    title: 'Sales Manager (HQ / Region)',
    territory: 'National HQ / Multi-Region',
    codePrefix: 'PL-MGR',
    description: 'Full access — all territories, forecasts, stalled alerts, lead routing & audit exports.',
    icon: Briefcase,
    gradient: 'from-emerald-600 to-teal-700',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    text: 'text-emerald-800',
    hover: 'hover:border-emerald-400 hover:shadow-emerald-100'
  },
  'Sales Rep': {
    title: 'Field Sales Rep — Bengaluru',
    territory: 'Bengaluru Urban',
    codePrefix: 'REP-BLR',
    description: 'Filtered view — only assigned leads & opportunities. No audit export or manual reassignment.',
    icon: UserCheck,
    gradient: 'from-blue-600 to-indigo-700',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    text: 'text-blue-800',
    hover: 'hover:border-blue-400 hover:shadow-blue-100'
  },
  'Compliance Officer': {
    title: 'Compliance & Regulatory Officer',
    territory: 'Regulatory & Governance HQ',
    codePrefix: 'PL-CMP',
    description: 'Full compliance & governance access, audit logs, Flag/Freeze Deal on UCPMP violations.',
    icon: Scale,
    gradient: 'from-purple-600 to-violet-700',
    bg: 'bg-purple-50',
    border: 'border-purple-200',
    text: 'text-purple-800',
    hover: 'hover:border-purple-400 hover:shadow-purple-100'
  }
};

export const AUTHORIZED_USERS = [
  {
    id: 'Sales Manager',
    name: 'Ananya Deshmukh',
    email: 'ananya.deshmukh@pharmalead.in',
    passwords: ['pharmalead2026', 'Manager@2026', 'ananya123'],
    title: 'Sales Manager (HQ / Region)',
    territory: 'National HQ / Multi-Region',
    employeeCode: 'PL-HQ-001',
    description: 'Full access — all territories, forecasts, stalled alerts, lead routing & audit exports.',
    icon: Briefcase,
    gradient: 'from-emerald-600 to-teal-700',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    text: 'text-emerald-800',
    hover: 'hover:border-emerald-400 hover:shadow-emerald-100',
    isPreset: true
  },
  {
    id: 'Sales Rep',
    name: 'Rajesh Varma',
    email: 'rajesh.varma@pharmalead.in',
    passwords: ['pharmalead2026', 'Rep@2026', 'rajesh123'],
    title: 'Field Sales Rep — Bengaluru',
    territory: 'Bengaluru Urban',
    employeeCode: 'REP-BLR-01',
    description: 'Filtered view — only assigned leads & opportunities. No audit export or manual reassignment.',
    icon: UserCheck,
    gradient: 'from-blue-600 to-indigo-700',
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    text: 'text-blue-800',
    hover: 'hover:border-blue-400 hover:shadow-blue-100',
    isPreset: true
  },
  {
    id: 'Compliance Officer',
    name: 'Dr. S. K. Mehta',
    email: 'sk.mehta@pharmalead.in',
    passwords: ['pharmalead2026', 'Compliance@2026', 'mehta123'],
    title: 'Compliance & Regulatory Officer',
    territory: 'Regulatory & Governance HQ',
    employeeCode: 'PL-CMP-007',
    description: 'Full compliance & governance access, audit logs, Flag/Freeze Deal on UCPMP violations.',
    icon: Scale,
    gradient: 'from-purple-600 to-violet-700',
    bg: 'bg-purple-50',
    border: 'border-purple-200',
    text: 'text-purple-800',
    hover: 'hover:border-purple-400 hover:shadow-purple-100',
    isPreset: true
  }
];

const STORAGE_KEY = 'vitaqual_custom_accounts';

export default function LoginScreen({ onLogin, onFailedLogin, onClose }) {
  // Mode: 'signin' or 'create'
  const [activeMode, setActiveMode] = useState('signin');

  // Sign In Form State — Clean empty inputs requiring verified email and password
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberSession, setRememberSession] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showCredentialsHint, setShowCredentialsHint] = useState(false);

  // 2-Step Gmail OTP Verification State
  const [pendingUser, setPendingUser] = useState(null);
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [otpTimeLeft, setOtpTimeLeft] = useState(300); // 5 minutes in seconds
  const [resendCooldown, setResendCooldown] = useState(30); // 30s resend cooldown
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [otpDeliveryInfo, setOtpDeliveryInfo] = useState(null);
  const digit0Ref = useRef(null);
  const digit1Ref = useRef(null);
  const digit2Ref = useRef(null);
  const digit3Ref = useRef(null);
  const digit4Ref = useRef(null);
  const digit5Ref = useRef(null);
  const otpInputRefs = [digit0Ref, digit1Ref, digit2Ref, digit3Ref, digit4Ref, digit5Ref];

  // Live countdown timer for OTP expiry and resend cooldown
  useEffect(() => {
    let timer;
    if (activeMode === 'otp_verify') {
      timer = setInterval(() => {
        setOtpTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
        setResendCooldown(prev => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [activeMode]);

  // Custom Account Creation Form State
  const [newAccount, setNewAccount] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Sales Manager'
  });
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  // Custom accounts loaded from localStorage
  const [customAccounts, setCustomAccounts] = useState([]);

  // Load custom accounts from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setCustomAccounts(parsed);
        }
      }
    } catch (e) {
      console.error('Failed to load custom accounts from localStorage:', e);
    }
  }, []);

  // Helper to get merged user list (presets + custom)
  const getAllUsers = () => {
    // Format custom accounts with proper role presets and styling
    const formattedCustom = customAccounts.map(c => {
      const preset = ROLE_PRESETS[c.role] || ROLE_PRESETS['Sales Manager'];
      return {
        id: c.role,
        name: c.name,
        email: c.email,
        passwords: [c.password],
        title: preset.title,
        territory: preset.territory,
        employeeCode: c.employeeCode || `${preset.codePrefix}-${Math.floor(100 + Math.random() * 900)}`,
        description: preset.description,
        icon: preset.icon,
        gradient: preset.gradient,
        bg: preset.bg,
        border: preset.border,
        text: preset.text,
        hover: preset.hover,
        isCustom: true
      };
    });

    return [...AUTHORIZED_USERS, ...formattedCustom];
  };

  // Sign In Handler with strict checking
  const handleFormLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    const cleanEmail = email.toLowerCase().trim();
    const cleanPassword = password.trim();

    if (!cleanEmail) {
      setError('Please enter your authorized corporate or personal email address.');
      return;
    }

    if (!cleanPassword) {
      setError('Please enter your security password.');
      return;
    }

    setIsLoggingIn(true);
    await new Promise(r => setTimeout(r, 600));

    const allUsers = getAllUsers();

    // Check if email exists in either preset or custom accounts
    const matchedUser = allUsers.find(u => u.email.toLowerCase() === cleanEmail);

    if (!matchedUser) {
      const errorMsg = `Access Denied: "${email}" is not registered. Please enter an authorized email or use "Create Personal Account" below.`;
      setError(errorMsg);
      setIsLoggingIn(false);
      if (onFailedLogin) {
        onFailedLogin(email, 'Unregistered Email Address');
      }
      return;
    }

    // Check password matching
    const isPasswordValid = matchedUser.passwords.includes(cleanPassword);

    if (!isPasswordValid) {
      const errorMsg = `Authentication Failed: Incorrect password for ${matchedUser.name} (${matchedUser.title}). Please verify your credentials.`;
      setError(errorMsg);
      setIsLoggingIn(false);
      if (onFailedLogin) {
        onFailedLogin(email, `Invalid Password for ${matchedUser.email}`);
      }
      return;
    }

    // Success: Password is valid! Proceed to 2-Step Gmail OTP verification
    setPendingUser(matchedUser);
    setIsLoggingIn(false);
    setIsSendingOtp(true);
    setError('');

    try {
      const otpResp = await api.sendOtp(cleanEmail, matchedUser.name);
      setOtpDeliveryInfo(otpResp);
      setOtpDigits(['', '', '', '', '', '']);
      setOtpTimeLeft(300);
      setResendCooldown(30);
      setActiveMode('otp_verify');
    } catch (err) {
      setError(`2-Step Verification Gateway Error: ${err.message || 'Could not send verification email.'}`);
    } finally {
      setIsSendingOtp(false);
    }
  };

  // 2-Step OTP Input & Verification Handlers
  const handleDigitChange = (index, value) => {
    const char = value.replace(/\D/g, '').slice(-1);
    const updated = [...otpDigits];
    updated[index] = char;
    setOtpDigits(updated);
    setError('');

    // Auto-advance to next input box
    if (char && index < 5) {
      otpInputRefs[index + 1].current?.focus();
    }
  };

  const handleDigitKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs[index - 1].current?.focus();
    }
  };

  const handleOtpPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const updated = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i++) {
      updated[i] = pasted[i];
    }
    setOtpDigits(updated);
    setError('');
    const targetIdx = Math.min(pasted.length, 5);
    otpInputRefs[targetIdx].current?.focus();
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || !pendingUser) return;
    setIsSendingOtp(true);
    setError('');
    try {
      const resp = await api.sendOtp(pendingUser.email, pendingUser.name);
      setOtpDeliveryInfo(resp);
      setOtpTimeLeft(300);
      setResendCooldown(30);
      setOtpDigits(['', '', '', '', '', '']);
      setSuccessMessage('A fresh 6-digit verification code has been dispatched.');
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err) {
      setError(err.message || 'Failed to dispatch new OTP code.');
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    if (e) e.preventDefault();
    const enteredOtp = otpDigits.join('').trim();
    if (enteredOtp.length !== 6) {
      setError('Please enter the full 6-digit verification code.');
      return;
    }

    if (otpTimeLeft <= 0) {
      setError('Verification code has expired. Please click "Resend Code" to receive a new one.');
      return;
    }

    setIsVerifyingOtp(true);
    setError('');

    try {
      const res = await api.verifyOtp(pendingUser.email, enteredOtp);
      if (res.verified) {
        // Successful 2FA verification! Unlock dashboard
        onLogin({
          role: pendingUser.id,
          name: pendingUser.name,
          email: pendingUser.email,
          title: pendingUser.title,
          employeeCode: pendingUser.employeeCode,
          method: '2fa_gmail_verified',
          rememberSession
        });
      }
    } catch (err) {
      const errorMsg = err.message || 'Invalid or expired verification code.';
      setError(errorMsg);
      if (onFailedLogin) {
        onFailedLogin(pendingUser.email, 'Failed 2FA OTP Attempt');
      }
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleBackToSignin = () => {
    setActiveMode('signin');
    setPendingUser(null);
    setOtpDigits(['', '', '', '', '', '']);
    setError('');
    setSuccessMessage('');
  };

  // Create Personal Account Handler
  const handleCreatePersonalAccount = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    const name = newAccount.name.trim();
    const cleanEmail = newAccount.email.toLowerCase().trim();
    const cleanPassword = newAccount.password.trim();
    const role = newAccount.role;

    if (!name) {
      setError('Please enter your full name.');
      return;
    }

    if (!cleanEmail || !cleanEmail.includes('@')) {
      setError('Please enter a valid corporate or personal email address.');
      return;
    }

    if (!cleanPassword || cleanPassword.length < 4) {
      setError('Please enter a password with at least 4 characters.');
      return;
    }

    // Check if email is already taken in presets or custom
    const allUsers = getAllUsers();
    if (allUsers.some(u => u.email.toLowerCase() === cleanEmail)) {
      setError(`Account with email "${cleanEmail}" already exists. You can sign in directly using this email.`);
      return;
    }

    setIsCreating(true);
    await new Promise(r => setTimeout(r, 500));

    const preset = ROLE_PRESETS[role] || ROLE_PRESETS['Sales Manager'];
    const customUserObj = {
      name,
      email: cleanEmail,
      password: cleanPassword,
      role,
      employeeCode: `${preset.codePrefix}-P${Date.now().toString().slice(-4)}`,
      createdAt: new Date().toISOString()
    };

    const updatedCustom = [...customAccounts, customUserObj];
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedCustom));
      setCustomAccounts(updatedCustom);
    } catch (err) {
      console.error('Failed to save custom account:', err);
    }

    setIsCreating(false);
    setSuccessMessage(`Account created for ${name} (${preset.title})! You can now sign in immediately.`);

    // Switch back to signin and prefill
    setEmail(cleanEmail);
    setPassword(cleanPassword);
    setActiveMode('signin');
  };

  // Delete custom account
  const handleDeleteCustomAccount = (e, emailToDelete) => {
    e.stopPropagation();
    const updated = customAccounts.filter(c => c.email.toLowerCase() !== emailToDelete.toLowerCase());
    setCustomAccounts(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (err) {
      console.error('Failed to remove custom account:', err);
    }
  };

  const handleAutofill = (user) => {
    setEmail(user.email);
    setPassword('');
    setError('');
  };

  const allAvailableUsers = getAllUsers();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-emerald-50/30 flex flex-col items-center justify-center p-4">
      
      {/* Background decorative elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-emerald-100/40 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-teal-100/30 rounded-full blur-3xl" />
        <div className="absolute top-1/3 left-1/4 w-64 h-64 bg-blue-50/40 rounded-full blur-3xl" />
      </div>

      {/* Main Login Card */}
      <div className="relative z-10 w-full max-w-md space-y-4">

        {/* Logo & Branding */}
        <div className="text-center space-y-2 relative">
          {onClose && (
            <button
              onClick={onClose}
              className="absolute right-0 top-0 p-1.5 text-slate-400 hover:text-slate-600 hover:bg-white rounded-lg transition-colors border border-slate-200 bg-white/80"
              title="Close Portal"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <div className="inline-flex items-center justify-center h-13 w-13 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-700 text-white shadow-lg shadow-emerald-200 mx-auto p-3">
            <Activity className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">VitaQual AI</h1>
            <p className="text-xs text-slate-500 font-medium">Life Sciences CRM — 2-Step Gmail Verification Portal</p>
          </div>
        </div>

        {/* Login & Registration Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden">
          
          {/* Top Mode Selector Tabs or Back to Login Bar */}
          {activeMode === 'otp_verify' ? (
            <div className="flex items-center justify-between border-b border-slate-200 bg-emerald-50/60 px-4 py-2.5 text-xs font-semibold">
              <button
                type="button"
                onClick={handleBackToSignin}
                className="flex items-center space-x-1.5 text-slate-600 hover:text-slate-900 transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back to Sign In</span>
              </button>
              <div className="flex items-center space-x-1.5 text-emerald-800">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>2-Step Gmail OTP</span>
              </div>
            </div>
          ) : (
            <div className="flex border-b border-slate-200 bg-slate-50/60 p-1.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => { setActiveMode('signin'); setError(''); }}
                className={`flex-1 py-2 px-3 rounded-lg text-center transition-all flex items-center justify-center space-x-1.5 ${
                  activeMode === 'signin'
                    ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Lock className="h-3.5 w-3.5" />
                <span>Sign In</span>
              </button>
              <button
                type="button"
                onClick={() => { setActiveMode('create'); setError(''); }}
                className={`flex-1 py-2 px-3 rounded-lg text-center transition-all flex items-center justify-center space-x-1.5 ${
                  activeMode === 'create'
                    ? 'bg-white text-emerald-800 shadow-xs border border-emerald-200'
                    : 'text-slate-500 hover:text-emerald-700'
                }`}
              >
                <UserPlus className="h-3.5 w-3.5 text-emerald-600" />
                <span>Create Personal Account</span>
              </button>
            </div>
          )}

          {/* Error Banner */}
          {error && (
            <div className="mx-6 mt-4 p-3.5 bg-rose-50 border border-rose-300 rounded-xl text-xs text-rose-900 flex items-start space-x-2.5 shadow-xs">
              <AlertTriangle className="h-4 w-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold text-rose-950">Authentication Notice</p>
                <p className="text-rose-800 text-[11px] mt-0.5 leading-relaxed">{error}</p>
              </div>
            </div>
          )}

          {/* Success Banner */}
          {successMessage && (
            <div className="mx-6 mt-4 p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-xs text-emerald-900 flex items-start space-x-2.5 shadow-xs">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-semibold text-emerald-950">Account Ready</p>
                <p className="text-emerald-800 text-[11px] mt-0.5">{successMessage}</p>
              </div>
            </div>
          )}

          {/* MODE 1: Standard Sign In Form */}
          {activeMode === 'signin' && (
            <form onSubmit={handleFormLogin} className="p-6 space-y-4">
              
              <div className="text-center pb-1">
                <h2 className="text-sm font-bold text-slate-900">Sign in to your account</h2>
                <p className="text-xs text-slate-500 mt-0.5">Enter your authorized email and password</p>
              </div>

              {/* Email Input */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="h-4 w-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="name@organization.com"
                    className="w-full text-xs pl-9 pr-3 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50/50 transition-all"
                    autoComplete="email"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Security Password</label>
                <div className="relative">
                  <Lock className="h-4 w-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Enter account password"
                    className="w-full text-xs pl-9 pr-10 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50/50 transition-all"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Session Toggle & Test Credentials Button */}
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => setRememberSession(!rememberSession)}
                  className="flex items-center space-x-2 text-xs text-slate-600 hover:text-slate-800 transition-colors"
                >
                  {rememberSession ? (
                    <ToggleRight className="h-5 w-5 text-emerald-600" />
                  ) : (
                    <ToggleLeft className="h-5 w-5 text-slate-400" />
                  )}
                  <span className="font-medium text-[11px]">Remember Session</span>
                </button>
                
                <button
                  type="button"
                  onClick={() => setShowCredentialsHint(!showCredentialsHint)}
                  className="text-[11px] text-emerald-700 hover:text-emerald-800 font-semibold flex items-center space-x-1"
                >
                  <KeyRound className="h-3 w-3" />
                  <span>{showCredentialsHint ? 'Hide Roster' : 'View Credentials'}</span>
                </button>
              </div>

              {/* Registered Roster Reference Dropdown */}
              {showCredentialsHint && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs max-h-56 overflow-y-auto">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Registered Accounts</span>
                    <span className="text-[10px] text-slate-400">Presets & Custom</span>
                  </div>
                  <div className="space-y-1.5 pt-1">
                    {allAvailableUsers.map((u) => (
                      <div key={u.email} className="flex items-center justify-between p-1.5 bg-white rounded border border-slate-200 text-[11px]">
                        <div className="min-w-0 pr-2">
                          <div className="flex items-center space-x-1">
                            <strong className="text-slate-800 truncate">{u.name}</strong>
                            {u.isCustom && (
                              <span className="px-1 py-0.2 rounded text-[8px] bg-purple-100 text-purple-700 font-bold">Custom</span>
                            )}
                          </div>
                          <span className="text-slate-500 block text-[10px] truncate">{u.email}</span>
                        </div>
                        <div className="flex items-center space-x-1 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() => handleAutofill(u)}
                            className="px-2 py-0.5 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-700 rounded font-semibold text-[10px] transition-colors border border-slate-200"
                          >
                            Autofill
                          </button>
                          {u.isCustom && (
                            <button
                              type="button"
                              onClick={(e) => handleDeleteCustomAccount(e, u.email)}
                              className="p-1 text-slate-400 hover:text-rose-600 transition-colors"
                              title="Delete custom credential"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Login Button */}
              <button
                type="submit"
                disabled={isLoggingIn || isSendingOtp}
                className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white text-xs font-semibold rounded-xl shadow-md shadow-emerald-200 transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {isSendingOtp ? (
                  <>
                    <div className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Dispatching 2-Step OTP...</span>
                  </>
                ) : isLoggingIn ? (
                  <>
                    <div className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Verifying Credentials...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    <span>Sign In with 2-Step Verification</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* MODE 3: 2-Step Gmail OTP Verification View */}
          {activeMode === 'otp_verify' && (
            <form onSubmit={handleVerifyOtp} className="p-6 space-y-4">
              
              <div className="text-center space-y-1">
                <div className="inline-flex p-2.5 bg-emerald-100 text-emerald-800 rounded-full mb-1 shadow-2xs">
                  <MailCheck className="h-6 w-6 text-emerald-600" />
                </div>
                <h2 className="text-base font-bold text-slate-900">2-Step Gmail Verification</h2>
                <p className="text-xs text-slate-500">
                  Secure 2-factor authentication — UCPMP & 21 CFR Part 11
                </p>
              </div>

              {/* Confirmation Banner */}
              <div className="p-3.5 bg-emerald-50/90 border border-emerald-200 rounded-xl text-xs space-y-1.5 shadow-2xs">
                <div className="flex items-center space-x-2 text-emerald-950 font-semibold">
                  <Mail className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                  <span>Verification Code Dispatched</span>
                </div>
                <p className="text-slate-700 text-[11px] leading-relaxed">
                  A 6-digit verification code has been sent to <strong className="text-slate-900 font-mono">{pendingUser?.email}</strong>.
                </p>
                {otpDeliveryInfo?.delivery_method === 'console_fallback' && otpDeliveryInfo?.dev_otp && (
                  <div className="mt-2 pt-2 border-t border-emerald-200/60 space-y-1.5 text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="text-emerald-800 font-mono">
                        Local Fallback OTP: <strong className="font-bold tracking-widest">{otpDeliveryInfo.dev_otp}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const digits = otpDeliveryInfo.dev_otp.split('');
                          setOtpDigits(digits);
                          setError('');
                        }}
                        className="px-2 py-0.5 rounded bg-white border border-emerald-300 text-emerald-800 font-bold hover:bg-emerald-50 text-[10px] transition-colors"
                      >
                        Autofill Code
                      </button>
                    </div>
                    <p className="text-[10px] text-emerald-700">
                      Gmail SMTP is in local test mode because <code className="font-mono">GMAIL_APP_PASSWORD</code> is not configured yet.
                    </p>
                  </div>
                )}
              </div>

              {/* 6-Digit OTP Input Boxes */}
              <div className="space-y-2">
                <label className="block text-center text-xs font-semibold text-slate-700">
                  Enter 6-Digit Verification Code
                </label>
                
                <div className="flex justify-center items-center space-x-2 sm:space-x-2.5" onPaste={handleOtpPaste}>
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={otpInputRefs[idx]}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleDigitChange(idx, e.target.value)}
                      onKeyDown={(e) => handleDigitKeyDown(idx, e)}
                      className={`h-12 w-11 sm:w-12 text-center text-xl font-bold font-mono rounded-xl border transition-all focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 ${
                        digit ? 'bg-emerald-50/50 border-emerald-400 text-emerald-950' : 'bg-slate-50/60 border-slate-300 text-slate-800'
                      }`}
                      autoFocus={idx === 0}
                    />
                  ))}
                </div>
              </div>

              {/* Timer & Resend Option */}
              <div className="flex items-center justify-between text-xs pt-1 px-1">
                <div className="flex items-center space-x-1.5 text-slate-500">
                  <Timer className={`h-3.5 w-3.5 ${otpTimeLeft <= 60 ? 'text-rose-500 animate-pulse' : 'text-slate-400'}`} />
                  <span className={`font-mono text-[11px] font-semibold ${otpTimeLeft <= 60 ? 'text-rose-600' : 'text-slate-600'}`}>
                    {otpTimeLeft > 0 ? (
                      `Expires in ${String(Math.floor(otpTimeLeft / 60)).padStart(2, '0')}:${String(otpTimeLeft % 60).padStart(2, '0')}`
                    ) : (
                      'Code Expired'
                    )}
                  </span>
                </div>

                <div>
                  {resendCooldown > 0 ? (
                    <span className="text-[11px] text-slate-400 font-medium">
                      Resend in {resendCooldown}s
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={handleResendOtp}
                      disabled={isSendingOtp}
                      className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 flex items-center space-x-1 transition-colors"
                    >
                      <RefreshCw className={`h-3 w-3 ${isSendingOtp ? 'animate-spin' : ''}`} />
                      <span>{isSendingOtp ? 'Sending...' : 'Resend Code'}</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-2 space-y-2">
                <button
                  type="submit"
                  disabled={isVerifyingOtp || otpDigits.join('').length !== 6 || otpTimeLeft <= 0}
                  className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 text-white text-xs font-semibold rounded-xl shadow-md shadow-emerald-200 transition-all flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isVerifyingOtp ? (
                    <>
                      <div className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Verifying Security Code...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-4 w-4" />
                      <span>Verify & Sign In</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleBackToSignin}
                  className="w-full py-2 text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors flex items-center justify-center space-x-1"
                >
                  <ArrowLeft className="h-3 w-3" />
                  <span>Back to Login</span>
                </button>
              </div>

            </form>
          )}

          {/* MODE 2: Create Personal Account Form */}
          {activeMode === 'create' && (
            <form onSubmit={handleCreatePersonalAccount} className="p-6 space-y-4">
              
              <div className="text-center pb-1">
                <div className="inline-flex p-2 bg-emerald-100 text-emerald-800 rounded-full mb-1">
                  <UserPlus className="h-4 w-4" />
                </div>
                <h2 className="text-sm font-bold text-slate-900">Create Personal Account</h2>
                  <p className="text-xs text-slate-500 mt-0.5">Saved locally to your browser — persistent sign-in</p>
              </div>

              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name *</label>
                <div className="relative">
                  <User className="h-4 w-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={newAccount.name}
                    onChange={(e) => setNewAccount({ ...newAccount, name: e.target.value })}
                    placeholder="Your full name"
                    className="w-full text-xs pl-9 pr-3 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50/50"
                  />
                </div>
              </div>

              {/* Email Address */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Personal / Work Email *</label>
                <div className="relative">
                  <Mail className="h-4 w-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={newAccount.email}
                    onChange={(e) => setNewAccount({ ...newAccount, email: e.target.value })}
                    placeholder="name@organization.com"
                    className="w-full text-xs pl-9 pr-3 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50/50"
                  />
                </div>
              </div>

              {/* Security Password */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Choose Password *</label>
                <div className="relative">
                  <Lock className="h-4 w-4 absolute left-3 top-2.5 text-slate-400" />
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    value={newAccount.password}
                    onChange={(e) => setNewAccount({ ...newAccount, password: e.target.value })}
                    placeholder="Choose a secure password"
                    className="w-full text-xs pl-9 pr-10 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 bg-slate-50/50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Role Selection */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">Select Platform Role *</label>
                <div className="space-y-1.5">
                  {Object.entries(ROLE_PRESETS).map(([roleKey, preset]) => {
                    const isSelected = newAccount.role === roleKey;
                    const Icon = preset.icon;
                    return (
                      <div
                        key={roleKey}
                        onClick={() => setNewAccount({ ...newAccount, role: roleKey })}
                        className={`p-2.5 rounded-xl border cursor-pointer transition-all flex items-start space-x-2.5 ${
                          isSelected
                            ? 'bg-emerald-50/70 border-emerald-500 ring-1 ring-emerald-500 shadow-xs'
                            : 'bg-white border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className={`p-1.5 rounded-lg bg-gradient-to-tr ${preset.gradient} text-white flex-shrink-0 mt-0.5`}>
                          <Icon className="h-3.5 w-3.5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-900">{preset.title}</span>
                            {isSelected && <span className="text-[10px] font-bold text-emerald-700">✓ Selected</span>}
                          </div>
                          <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">{preset.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Submit Button */}
              <div className="pt-2 space-y-2">
                <button
                  type="submit"
                  disabled={isCreating}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-md shadow-emerald-200 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  {isCreating ? (
                    <>
                      <div className="h-3.5 w-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Saving Account...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      <span>Save & Enable Personal Sign In</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveMode('signin')}
                  className="w-full py-2 text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors"
                >
                  Back to Sign In
                </button>
              </div>

            </form>
          )}

        </div>

        {/* Footer */}
        <div className="text-center space-y-1">
          <div className="flex items-center justify-center space-x-1.5 text-[10px] text-slate-400">
            <ShieldCheck className="h-3 w-3" />
            <span>Strict 21 CFR Part 11 & UCPMP Audit Protection Active</span>
          </div>
          <p className="text-[10px] text-slate-400">VitaQual AI Platform · Life Sciences Enterprise CRM</p>
        </div>
      </div>
    </div>
  );
}
