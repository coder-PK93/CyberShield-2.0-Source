import React, { useState } from 'react';
import {
  Info,
  KeyRound,
  LogOut,
  ShieldCheck,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { AppPage, DemoUser, SecurityDashboardStats } from '@/src/types/security';
import { DemoAuthService } from '@/src/services/storageService';
import { useLanguage } from '@/src/i18n/LanguageContext';

interface AccountAuthViewProps {
  currentUser: DemoUser | null;
  stats: SecurityDashboardStats;
  onAuthChange: (user: DemoUser | null) => void;
  onNavigate: (page: AppPage) => void;
}

export function AccountAuthView({
  currentUser,
  stats,
  onAuthChange,
  onNavigate,
}: AccountAuthViewProps) {
  const { t } = useLanguage();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateEmail = (val: string) => val.trim().length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);

    if (!validateEmail(email)) {
      setError(t.account.errorInvalidEmail);
      return;
    }

    if (password.length < 8 || password.length > 128) {
      setError(t.account.errorPasswordLength);
      return;
    }

    if (mode === 'signup') {
      if (fullName.trim().length < 2 || fullName.trim().length > 80) {
        setError(t.account.errorNameLength);
        return;
      }
      if (password !== confirmPassword) {
        setError(t.account.errorPasswordMismatch);
        return;
      }
      if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
        setError(t.account.errorPasswordComplexity);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      if (mode === 'signup') {
        const res = await DemoAuthService.register({ fullName, email, password });
        if (!res.ok) {
          setError(res.error);
        } else {
          onAuthChange(res.user);
          setPassword('');
          setConfirmPassword('');
          setStatusMessage(t.account.statusCreated);
        }
      } else {
        const res = await DemoAuthService.login(email, password);
        if (!res.ok) {
          setError(res.error);
        } else {
          onAuthChange(res.user);
          setPassword('');
          setStatusMessage(t.account.statusSignedIn);
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickDemo = async () => {
    setIsSubmitting(true);
    try {
      const user = await DemoAuthService.loginWithDemoPreset();
      onAuthChange(user);
      setError(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    DemoAuthService.logout();
    onAuthChange(null);
    setStatusMessage(t.account.statusSignedOut);
  };

  if (currentUser) {
    return (
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-50">{t.account.dashboardTitle}</h1>
            <p className="text-sm text-slate-400 mt-1">
              {t.account.dashboardSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/20 transition-colors cursor-pointer self-start sm:self-auto"
          >
            <LogOut className="h-4 w-4" />
            <span>{t.account.signOut}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 cyber-panel rounded-xl p-6 space-y-5">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-300">
                <UserCheck className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-50">{currentUser.fullName}</h2>
                <p className="font-mono text-xs text-slate-400">{currentUser.email}</p>
              </div>
            </div>

            <div className="divide-y divide-slate-800/80 text-sm">
              <div className="py-2.5 flex justify-between gap-2">
                <span className="text-slate-400">{t.account.profileRole}</span>
                <span className="text-slate-100 font-medium">{currentUser.role}</span>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <span className="text-slate-400">{t.account.sessionStorage}</span>
                <span className="text-cyan-300 font-medium text-right">{t.account.sessionStorageValue}</span>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <span className="text-slate-400">{t.account.credentialHandling}</span>
                <span className="text-slate-200 text-right">{t.account.credentialHandlingValue}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 cyber-panel rounded-xl p-6 space-y-5">
            <h2 className="text-lg font-semibold text-slate-50">{t.account.summaryTitle}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-lg bg-[#070b17] border border-slate-800 p-4 space-y-1">
                <div className="text-xs text-slate-400">{t.account.savedAssessments}</div>
                <div className="font-mono text-2xl font-semibold text-slate-50 tabular-nums">
                  {stats.totalAnalyses}
                </div>
              </div>
              <div className="rounded-lg bg-[#070b17] border border-slate-800 p-4 space-y-1">
                <div className="text-xs text-slate-400">{t.account.awarenessScore}</div>
                <div className="font-mono text-2xl font-semibold text-cyan-300 tabular-nums">
                  {stats.completedModulesCount > 0 ? `${stats.awarenessScorePercent}%` : '—'}
                </div>
              </div>
              <div className="rounded-lg bg-[#070b17] border border-slate-800 p-4 space-y-1">
                <div className="text-xs text-slate-400">{t.account.quizzesCompleted}</div>
                <div className="font-mono text-2xl font-semibold text-violet-300 tabular-nums">
                  {stats.completedModulesCount} / {stats.totalModulesCount}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 cursor-pointer"
              >
                {t.account.openDashboard}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('learning-center')}
                className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/50 cursor-pointer"
              >
                {t.account.continueLearning}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-50">
          {mode === 'login' ? t.account.loginTitle : t.account.signupTitle}
        </h1>
        <p className="text-sm text-slate-400">
          {t.account.authSubtitle}
        </p>
      </div>

      <div className="rounded-xl border border-cyan-500/25 bg-cyan-950/20 p-4 flex items-start gap-3 text-xs text-slate-300">
        <Info className="h-4 w-4 text-cyan-300 shrink-0 mt-0.5" />
        <span>
          {t.account.securityNote}
        </span>
      </div>

      <div className="cyber-panel rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div className="inline-flex rounded-lg bg-[#070b17] border border-slate-800 p-1 gap-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`px-4 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                mode === 'login' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.account.loginTab}
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setError(null);
              }}
              className={`px-4 py-1.5 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                mode === 'signup' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.account.signupTab}
            </button>
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleQuickDemo}
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3.5 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/20 disabled:opacity-60 transition-colors cursor-pointer"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>{t.account.quickDemoLogin}</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div className="space-y-1.5">
              <label htmlFor="auth-name" className="block text-xs font-medium text-slate-200">
                {t.account.fullNameLabel}
              </label>
              <input
                id="auth-name"
                type="text"
                maxLength={80}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={t.account.fullNamePlaceholder}
                className="w-full rounded-lg border border-slate-700 bg-[#070b17] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="auth-email" className="block text-xs font-medium text-slate-200">
              {t.account.emailLabel}
            </label>
            <input
              id="auth-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.account.emailPlaceholder}
              className="w-full rounded-lg border border-slate-700 bg-[#070b17] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="auth-pass" className="block text-xs font-medium text-slate-200">
              {t.account.passwordLabel}
            </label>
            <input
              id="auth-pass"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={t.account.passwordPlaceholder}
              className="w-full rounded-lg border border-slate-700 bg-[#070b17] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          {mode === 'signup' && (
            <div className="space-y-1.5">
              <label htmlFor="auth-confirm" className="block text-xs font-medium text-slate-200">
                {t.account.confirmPasswordLabel}
              </label>
              <input
                id="auth-confirm"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder={t.account.confirmPasswordPlaceholder}
                className="w-full rounded-lg border border-slate-700 bg-[#070b17] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </div>
          )}

          {error && <p className="text-xs text-rose-400">{error}</p>}
          {statusMessage && <p className="text-xs text-cyan-300">{statusMessage}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3 text-sm font-semibold text-white hover:from-blue-500 hover:to-cyan-400 disabled:opacity-60 transition-all cursor-pointer"
          >
            {mode === 'login' ? <KeyRound className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
            <span>{mode === 'login' ? t.account.submitLogin : t.account.submitSignup}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
