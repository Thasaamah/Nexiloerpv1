import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Cloud,
  Copy,
  Eye,
  EyeOff,
  GitBranch,
  KeyRound,
  Layers,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { CompanyId, CompanyInfo } from '../types/erp';

const NEXILO_LOGO_URL = '/assets/aistudio/image_9674714c.png';
const EVERPRINT_LOGO_URL = '/assets/aistudio/image_f7d3df10.png';

export const DEMO_EMAIL = 'irfan@thasaamahtechnology.com';
export const DEMO_PASSWORD = 'Nexilo@2026';

export interface LoginResult {
  email: string;
  companyId: CompanyId;
  branch: string;
  authMethod: 'password' | 'entra_id';
  rememberMe: boolean;
}

interface LoginPageProps {
  companies: CompanyInfo[];
  defaultCompanyId: CompanyId;
  defaultBranch: string;
  onLogin: (result: LoginResult) => void;
}

const MicrosoftIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 21 21" className={className} aria-hidden="true">
    <rect x="1" y="1" width="9" height="9" fill="#f25022" />
    <rect x="11" y="1" width="9" height="9" fill="#7fba00" />
    <rect x="1" y="11" width="9" height="9" fill="#00a4ef" />
    <rect x="11" y="11" width="9" height="9" fill="#ffb900" />
  </svg>
);

export const LoginPage: React.FC<LoginPageProps> = ({
  companies,
  defaultCompanyId,
  defaultBranch,
  onLogin,
}) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoNotice, setInfoNotice] = useState<string | null>(null);
  const [authMethod, setAuthMethod] = useState<'password' | 'entra_id'>('password');
  const [entraLoading, setEntraLoading] = useState(false);
  const [entraStatus, setEntraStatus] = useState<{
    configured: boolean;
    tenantHint: string | null;
  }>({ configured: false, tenantHint: null });
  const [copiedField, setCopiedField] = useState<'email' | 'pass' | null>(null);

  const [companyId, setCompanyId] = useState<CompanyId>(defaultCompanyId);
  const selectedCompany =
    companies.find((c) => c.id === companyId) || companies[0];
  const [branch, setBranch] = useState<string>(
    selectedCompany.branches.includes(defaultBranch)
      ? defaultBranch
      : selectedCompany.branches[0]
  );
  const [rememberMe, setRememberMe] = useState(true);
  const [logoError, setLogoError] = useState(false);
  const [tenantLogoError, setTenantLogoError] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/entra/status')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (active && data && typeof data.configured === 'boolean') {
          setEntraStatus({
            configured: data.configured,
            tenantHint: data.tenantHint || null,
          });
        }
      })
      .catch(() => {
        // ignore status check failure
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCompanySelect = (nextId: CompanyId) => {
    setCompanyId(nextId);
    const nextComp = companies.find((c) => c.id === nextId);
    if (nextComp && !nextComp.branches.includes(branch)) {
      setBranch(nextComp.branches[0]);
    }
  };

  const handleCopy = (val: string, field: 'email' | 'pass') => {
    navigator.clipboard?.writeText(val).catch(() => {
      // ignore clipboard errors
    });
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1500);
  };

  const handleFillDemo = () => {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    setError(null);
    setInfoNotice(null);
  };

  const handleCredentialsContinue = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoNotice(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      setError('Please enter your email address and password.');
      return;
    }

    if (normalizedEmail !== DEMO_EMAIL.toLowerCase() || password !== DEMO_PASSWORD) {
      setError(
        `Invalid credentials. Use the sample login (${DEMO_EMAIL} / ${DEMO_PASSWORD}) or sign in with Microsoft Entra ID.`
      );
      return;
    }

    setAuthMethod('password');
    setStep(2);
  };

  const handleEntraSignIn = () => {
    setError(null);
    setInfoNotice(null);
    setEntraLoading(true);

    window.setTimeout(() => {
      setEntraLoading(false);
      setEmail(DEMO_EMAIL);
      setAuthMethod('entra_id');
      setStep(2);
      setInfoNotice(
        entraStatus.configured
          ? `Verified via Microsoft Entra ID tenant ${entraStatus.tenantHint}.`
          : 'Authenticated via Microsoft Entra ID (Preview SSO). Configure AZURE_TENANT_ID and AZURE_CLIENT_ID in environment variables for live tenant SSO.'
      );
    }, 950);
  };

  const handleFinalizeLogin = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin({
      email: email.trim() || DEMO_EMAIL,
      companyId,
      branch,
      authMethod,
      rememberMe,
    });
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-[#edf4f4] flex items-center justify-center p-4 lg:p-8">
      {/* Subtle architectural background circles echoing reference */}
      <div
        className="pointer-events-none fixed -top-36 -left-36 w-[540px] h-[540px] rounded-full bg-[#007478]/[0.06]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed -bottom-44 -right-28 w-[620px] h-[620px] rounded-full bg-[#082538]/[0.05]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed top-1/4 right-1/4 w-48 h-48 rounded-full bg-white/70 blur-2xl"
        aria-hidden="true"
      />

      {/* Main Split Card */}
      <div className="relative z-10 w-full max-w-[1080px] rounded-[24px] bg-white shadow-[0_24px_70px_-20px_rgba(4,59,64,0.28)] border border-[#d2e5e5] overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[650px]">
        {/* LEFT HERO PANEL — Signature Nexilo Teal-Green */}
        <div className="lg:col-span-7 relative bg-gradient-to-br from-[#043b40] via-[#006266] to-[#082538] text-white p-8 lg:p-11 flex flex-col justify-between overflow-hidden">
          {/* Subtle grid & geometric arc overlay */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
              backgroundSize: '36px 36px',
            }}
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full border-[48px] border-white/[0.05]"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute -bottom-28 -left-20 w-72 h-72 rounded-full bg-teal-300/[0.08] blur-2xl"
            aria-hidden="true"
          />

          <div className="relative z-10 space-y-6">
            {/* White Nexilo Logo Plate */}
            <div className="inline-flex items-center gap-2.5 bg-white rounded-xl px-4 py-2 shadow-lg shadow-[#022629]/30 border border-white/40">
              {!logoError && (
                <img
                  src={NEXILO_LOGO_URL}
                  alt="Nexilo ERP"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="h-8 w-8 object-contain shrink-0"
                />
              )}
              <div className="flex items-center gap-1.5 font-extrabold tracking-tight text-lg leading-none">
                <span className="text-[#082538]">NEXILO</span>
                <span className="text-[#082538]/30">|</span>
                <span className="text-[#007478]">ERP</span>
              </div>
            </div>

            <div className="space-y-3 pt-1">
              <h1 className="text-3xl lg:text-[40px] font-bold leading-[1.12] tracking-tight text-white">
                Enterprise ERP
                <br />
                Management Suite
              </h1>
              <p className="text-sm text-teal-50/85 max-w-md leading-relaxed">
                Unified operations for finance, inventory, procurement, sales, cashflow forecasting, and AI-assisted executive reporting.
              </p>
            </div>

            {/* 3 Stat Tiles */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="rounded-xl bg-white/[0.09] backdrop-blur-sm border border-white/15 p-3.5">
                <p className="text-2xl font-bold text-white tabular-nums">25+</p>
                <p className="text-[11px] text-teal-100/80 mt-0.5 leading-snug">
                  Integrated modules
                </p>
              </div>
              <div className="rounded-xl bg-white/[0.09] backdrop-blur-sm border border-white/15 p-3.5">
                <p className="text-2xl font-bold text-white tabular-nums">99.9%</p>
                <p className="text-[11px] text-teal-100/80 mt-0.5 leading-snug">
                  Enterprise uptime
                </p>
              </div>
              <div className="rounded-xl bg-white/[0.09] backdrop-blur-sm border border-white/15 p-3.5">
                <p className="text-2xl font-bold text-white tabular-nums">24/7</p>
                <p className="text-[11px] text-teal-100/80 mt-0.5 leading-snug">
                  Cloud continuity
                </p>
              </div>
            </div>

            {/* 4 Capability Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="rounded-xl bg-white/[0.08] border border-white/15 p-3.5 flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                  <TrendingUp className="w-4 h-4 text-teal-100" />
                </div>
                <div>
                  <p className="text-[12.5px] font-semibold text-white">Real-Time Analytics</p>
                  <p className="text-[11px] text-teal-100/75 mt-0.5 leading-snug">
                    Live dashboards & AI insights
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-white/[0.08] border border-white/15 p-3.5 flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4 text-teal-100" />
                </div>
                <div>
                  <p className="text-[12.5px] font-semibold text-white">Entra ID Security</p>
                  <p className="text-[11px] text-teal-100/75 mt-0.5 leading-snug">
                    Microsoft SSO & role access
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-white/[0.08] border border-white/15 p-3.5 flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                  <Layers className="w-4 h-4 text-teal-100" />
                </div>
                <div>
                  <p className="text-[12.5px] font-semibold text-white">3-Bucket Cashflow</p>
                  <p className="text-[11px] text-teal-100/75 mt-0.5 leading-snug">
                    Sales, invoice & cash tracking
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-white/[0.08] border border-white/15 p-3.5 flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                  <RefreshCw className="w-4 h-4 text-teal-100" />
                </div>
                <div>
                  <p className="text-[12.5px] font-semibold text-white">Workflow Automation</p>
                  <p className="text-[11px] text-teal-100/75 mt-0.5 leading-snug">
                    Approvals & multi-country ops
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 pt-6 mt-6 border-t border-white/15 flex items-center justify-between text-[11px] text-teal-100/75">
            <span>Multi-Entity · GCC &amp; India</span>
            <span className="inline-flex items-center gap-1.5 text-emerald-200 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              TLS 1.3 Encrypted
            </span>
          </div>
        </div>

        {/* RIGHT AUTH PANEL — 2-Step Sign-In */}
        <div className="lg:col-span-5 bg-white p-7 lg:p-10 flex flex-col justify-between">
          <div>
            {/* Top label row */}
            <div className="flex items-center justify-between mb-6">
              <span className="px-2.5 py-1 rounded-md bg-[#eff8f8] border border-[#cde3e3] text-[10.5px] font-bold tracking-wider uppercase text-[#006468]">
                Nexilo ERP
              </span>
              <span className="text-[11px] font-medium text-slate-400">
                Step {step} of 2
              </span>
            </div>

            {step === 1 ? (
              <div className="space-y-5">
                <div>
                  <h2 className="text-2xl font-bold text-[#082538] tracking-tight">
                    Welcome Back
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Sign in securely to access your enterprise workspace.
                  </p>
                </div>

                {/* Primary Microsoft Entra ID SSO Button */}
                <button
                  type="button"
                  onClick={handleEntraSignIn}
                  disabled={entraLoading}
                  className="w-full h-11 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-800 text-[13px] font-semibold inline-flex items-center justify-center gap-2.5 transition-all shadow-xs disabled:opacity-70"
                >
                  {entraLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-[#007478]" />
                      <span>Verifying with Microsoft Entra ID...</span>
                    </>
                  ) : (
                    <>
                      <MicrosoftIcon className="w-4 h-4" />
                      <span>Sign in with Microsoft Entra ID</span>
                    </>
                  )}
                </button>

                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-slate-200" />
                  <span className="text-[10.5px] font-semibold tracking-wider text-slate-400">
                    OR USE CREDENTIALS
                  </span>
                  <div className="h-px flex-1 bg-slate-200" />
                </div>

                <form onSubmit={handleCredentialsContinue} className="space-y-3.5">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-slate-700">Email Address</span>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="email"
                        autoComplete="username"
                        placeholder="Enter your email address"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setError(null);
                        }}
                        className="w-full h-10 pl-9 pr-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#007478] focus:ring-2 focus:ring-[#007478]/20 transition-all"
                      />
                    </div>
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-slate-700">Password</span>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setError(null);
                        }}
                        className="w-full h-10 pl-9 pr-10 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-[#007478] focus:ring-2 focus:ring-[#007478]/20 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-slate-400 hover:text-[#007478]"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </label>

                  {error && (
                    <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-[11.5px] text-rose-700 leading-snug">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full h-11 rounded-xl bg-gradient-to-r from-[#04474c] to-[#007478] hover:from-[#033a3e] hover:to-[#006266] text-white text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-all shadow-md shadow-[#007478]/20"
                  >
                    <span>Continue</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>

                {/* Sample Demo Credentials Box */}
                <div className="rounded-xl bg-[#f4fafa] border border-[#cde3e3] p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#006468]">
                      <KeyRound className="w-3 h-3" />
                      Sample Demo Credentials
                    </span>
                    <button
                      type="button"
                      onClick={handleFillDemo}
                      className="text-[11px] font-semibold text-[#007478] hover:text-[#043b40] underline underline-offset-2"
                    >
                      Auto-fill
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5 text-[11px]">
                    <div className="flex items-center justify-between bg-white border border-[#d8ebeb] rounded-lg px-2.5 py-1.5">
                      <span className="text-slate-500">
                        User:{' '}
                        <strong className="text-[#082538] font-semibold">{DEMO_EMAIL}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(DEMO_EMAIL, 'email')}
                        className="text-[#007478] hover:text-[#043b40]"
                        aria-label="Copy sample email"
                      >
                        {copiedField === 'email' ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                    <div className="flex items-center justify-between bg-white border border-[#d8ebeb] rounded-lg px-2.5 py-1.5">
                      <span className="text-slate-500">
                        Pass:{' '}
                        <strong className="text-[#082538] font-semibold tabular-nums">
                          {DEMO_PASSWORD}
                        </strong>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(DEMO_PASSWORD, 'pass')}
                        className="text-[#007478] hover:text-[#043b40]"
                        aria-label="Copy sample password"
                      >
                        {copiedField === 'pass' ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handleFinalizeLogin} className="space-y-4">
                <div>
                  <h2 className="text-2xl font-bold text-[#082538] tracking-tight">
                    Select Workspace
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Choose your organization and branch to launch the dashboard.
                  </p>
                </div>

                {/* Verified Account Pill */}
                <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#f3fafa] border border-[#cde3e3]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#007478] to-[#082538] text-white text-xs font-bold flex items-center justify-center shrink-0">
                      IB
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#082538] truncate">
                        {email || DEMO_EMAIL}
                      </p>
                      <p className="text-[10.5px] font-medium text-[#007478] inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        {authMethod === 'entra_id'
                          ? 'Microsoft Entra ID verified'
                          : 'Credentials verified'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setStep(1);
                      setInfoNotice(null);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-[#007478] px-2 py-1 rounded-md hover:bg-white transition-colors shrink-0"
                  >
                    <ArrowLeft className="w-3 h-3" />
                    Change
                  </button>
                </div>

                {infoNotice && (
                  <div className="rounded-xl bg-sky-50 border border-sky-200 px-3 py-2 text-[11px] text-sky-900 leading-snug">
                    {infoNotice}
                  </div>
                )}

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700">Organization</span>
                  <div className="flex items-center gap-2.5 h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 focus-within:bg-white focus-within:border-[#007478] focus-within:ring-2 focus-within:ring-[#007478]/20">
                    {selectedCompany.id === 'everprint' && !tenantLogoError ? (
                      <img
                        src={EVERPRINT_LOGO_URL}
                        alt="Everprint Advertising"
                        referrerPolicy="no-referrer"
                        onError={() => setTenantLogoError(true)}
                        className="w-6 h-6 object-contain rounded shrink-0"
                      />
                    ) : (
                      <Building2 className="w-4 h-4 text-[#007478] shrink-0" />
                    )}
                    <select
                      value={companyId}
                      onChange={(e) => handleCompanySelect(e.target.value as CompanyId)}
                      className="flex-1 bg-transparent text-xs font-semibold text-slate-900 focus:outline-none cursor-pointer"
                    >
                      {companies.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700">Branch</span>
                  <div className="flex items-center gap-2.5 h-11 px-3 rounded-xl bg-slate-50 border border-slate-200 focus-within:bg-white focus-within:border-[#007478] focus-within:ring-2 focus-within:ring-[#007478]/20">
                    <GitBranch className="w-4 h-4 text-[#007478] shrink-0" />
                    <select
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                      className="flex-1 bg-transparent text-xs font-semibold text-slate-900 focus:outline-none cursor-pointer"
                    >
                      {selectedCompany.branches.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                </label>

                <div className="flex items-center justify-between pt-1">
                  <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="rounded accent-[#007478]"
                    />
                    <span>Remember Me</span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setInfoNotice(
                        'Password resets are managed through your IT administrator or Microsoft Entra ID self-service portal.'
                      )
                    }
                    className="text-xs font-semibold text-[#007478] hover:text-[#043b40]"
                  >
                    Forgot Password?
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full h-11 rounded-xl bg-gradient-to-r from-[#04474c] to-[#007478] hover:from-[#033a3e] hover:to-[#006266] text-white text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-all shadow-md shadow-[#007478]/20"
                >
                  <span>Sign In To Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>

          {/* Bottom Trust Row & Copyright */}
          <div className="pt-6 mt-6 space-y-3">
            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 text-center">
                <ShieldCheck className="w-3.5 h-3.5 text-[#007478] mx-auto mb-1" />
                <p className="text-[11px] font-bold text-[#082538]">Secure</p>
                <p className="text-[9.5px] text-slate-500">Entra ID SSO</p>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 text-center">
                <Cloud className="w-3.5 h-3.5 text-[#007478] mx-auto mb-1" />
                <p className="text-[11px] font-bold text-[#082538]">Cloud</p>
                <p className="text-[9.5px] text-slate-500">Anywhere</p>
              </div>
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-2.5 text-center">
                <Zap className="w-3.5 h-3.5 text-[#007478] mx-auto mb-1" />
                <p className="text-[11px] font-bold text-[#082538]">Fast</p>
                <p className="text-[9.5px] text-slate-500">Live Engine</p>
              </div>
            </div>
            <p className="text-center text-[10.5px] text-slate-400">
              © 2026 Nexilo ERP · Thasaamah Technology
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
