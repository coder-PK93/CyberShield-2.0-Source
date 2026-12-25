import React, { useState } from 'react';
import { Info, Loader2, Shield, Smartphone } from 'lucide-react';
import { analyzeApplicationRisk } from '@/src/engine/riskAssessmentEngine';
import { AnalysisReport, AppAwarenessInput, AppPage } from '@/src/types/security';
import { RiskResultCard } from '@/src/components/RiskResultCard';
import { useLanguage } from '@/src/i18n/LanguageContext';

interface AppAwarenessViewProps {
  onReportGenerated: (report: AnalysisReport) => void;
  onNavigate: (page: AppPage) => void;
}

const PERMISSION_IDS = [
  'accessibility',
  'sms',
  'contacts',
  'screen_control',
  'device_admin',
  'install_packages',
] as const;

const APP_SAMPLES: Array<{
  key: 'eChallan' | 'remoteSupport';
  appName: string;
  installSource: AppAwarenessInput['installSource'];
  permissions: string[];
  description: string;
}> = [
  {
    key: 'eChallan',
    appName: 'RTO_EChallan_Notice.apk',
    installSource: 'messaging_app',
    permissions: ['sms', 'accessibility', 'contacts'],
    description:
      'Received as an APK file on WhatsApp claiming an unpaid traffic challan. Upon opening, it prompts to turn on Accessibility Service and Read SMS permissions.',
  },
  {
    key: 'remoteSupport',
    appName: 'QuickSupport Remote Viewer',
    installSource: 'official_store',
    permissions: ['screen_control'],
    description:
      'An incoming caller claiming to be bank support told me to install this screen share app and read out the 9-digit session code to process a KYC refund.',
  },
];

export function AppAwarenessView({ onReportGenerated, onNavigate }: AppAwarenessViewProps) {
  const { t } = useLanguage();
  const [appName, setAppName] = useState('');
  const [installSource, setInstallSource] =
    useState<AppAwarenessInput['installSource']>('official_store');
  const [requestedPermissions, setRequestedPermissions] = useState<string[]>([]);
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisReport | null>(null);

  const togglePermission = (permId: string) => {
    setRequestedPermissions((prev) =>
      prev.includes(permId) ? prev.filter((p) => p !== permId) : [...prev, permId]
    );
  };

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appName.trim()) {
      setError(t.appAwareness.errorEmpty);
      return;
    }

    setError(null);
    setIsAnalyzing(true);
    setTimeout(() => {
      const report = analyzeApplicationRisk({
        appName: appName.trim(),
        installSource,
        requestedPermissions,
        description: description.trim(),
      });
      setResult(report);
      onReportGenerated(report);
      setIsAnalyzing(false);
    }, 320);
  };

  const applySample = (s: (typeof APP_SAMPLES)[number]) => {
    setAppName(s.appName);
    setInstallSource(s.installSource);
    setRequestedPermissions(s.permissions);
    setDescription(s.description);
    setError(null);
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs text-blue-300 font-medium">
          <Smartphone className="h-4 w-4" />
          <span>{t.appAwareness.badge}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-50">
          {t.appAwareness.title}
        </h1>
        <p className="text-sm text-slate-400 max-w-3xl leading-relaxed">
          {t.appAwareness.subtitle}
        </p>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#0b1121] p-4 flex items-start gap-3 text-xs text-slate-300">
        <Info className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
        <span>
          {t.appAwareness.boundaryNote}
        </span>
      </div>

      <form onSubmit={handleAnalyze} className="cyber-panel rounded-xl p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <label htmlFor="app-name" className="block text-sm font-medium text-slate-200">
              {t.appAwareness.appNameLabel}
            </label>
            <input
              id="app-name"
              type="text"
              maxLength={160}
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              placeholder={t.appAwareness.appNamePlaceholder}
              className="w-full rounded-lg border border-slate-700 bg-[#070b17] px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="install-source" className="block text-sm font-medium text-slate-200">
              {t.appAwareness.sourceLabel}
            </label>
            <select
              id="install-source"
              value={installSource}
              onChange={(e) =>
                setInstallSource(e.target.value as AppAwarenessInput['installSource'])
              }
              className="w-full rounded-lg border border-slate-700 bg-[#070b17] px-4 py-2.5 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
            >
              <option value="official_store">{t.appAwareness.sources.official_store}</option>
              <option value="messaging_app">{t.appAwareness.sources.messaging_app}</option>
              <option value="apk_link">{t.appAwareness.sources.apk_link}</option>
              <option value="third_party_site">{t.appAwareness.sources.third_party_site}</option>
              <option value="unknown">{t.appAwareness.sources.unknown}</option>
            </select>
          </div>
        </div>

        <div className="space-y-2.5">
          <span className="block text-sm font-medium text-slate-200">
            {t.appAwareness.permissionsLabel}
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {PERMISSION_IDS.map((permId) => {
              const checked = requestedPermissions.includes(permId);
              return (
                <button
                  key={permId}
                  type="button"
                  onClick={() => togglePermission(permId)}
                  className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-xs font-medium text-left transition-colors cursor-pointer ${
                    checked
                      ? 'border-cyan-400/60 bg-cyan-500/12 text-cyan-200'
                      : 'border-slate-800 bg-[#070b17] text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <span>{t.appAwareness.permissions[permId]}</span>
                  <span className="font-mono text-[11px]">{checked ? t.appAwareness.selected : '—'}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="app-desc" className="block text-sm font-medium text-slate-200">
            {t.appAwareness.descLabel}
          </label>
          <textarea
            id="app-desc"
            rows={4}
            maxLength={5000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t.appAwareness.descPlaceholder}
            className="w-full rounded-lg border border-slate-700 bg-[#070b17] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
          />
          {error && <p className="text-xs text-rose-400">{error}</p>}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400 mr-1">{t.appAwareness.samplesLabel}</span>
            {APP_SAMPLES.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => applySample(s)}
                className="rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-cyan-400/50 hover:text-cyan-200 transition-colors cursor-pointer"
              >
                {t.appAwareness.samples[s.key]}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={isAnalyzing}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-2.5 text-sm font-semibold text-white hover:from-blue-500 hover:to-cyan-400 disabled:opacity-60 transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isAnalyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Shield className="h-4 w-4" />}
            <span>{isAnalyzing ? t.appAwareness.evaluatingBtn : t.appAwareness.assessBtn}</span>
          </button>
        </div>
      </form>

      {!isAnalyzing && result && (
        <RiskResultCard
          report={result}
          onReset={() => {
            setResult(null);
            setAppName('');
            setInstallSource('official_store');
            setRequestedPermissions([]);
            setDescription('');
          }}
          onNavigateReporting={() => onNavigate('reporting')}
        />
      )}
    </div>
  );
}
