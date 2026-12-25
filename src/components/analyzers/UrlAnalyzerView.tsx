import React, { useState } from 'react';
import { Link2, Loader2, Shield } from 'lucide-react';
import { analyzeUrl } from '@/src/engine/riskAssessmentEngine';
import { AnalysisReport, AppPage } from '@/src/types/security';
import { RiskResultCard } from '@/src/components/RiskResultCard';
import { useLanguage } from '@/src/i18n/LanguageContext';

interface UrlAnalyzerViewProps {
  onReportGenerated: (report: AnalysisReport) => void;
  onNavigate: (page: AppPage) => void;
}

const URL_SAMPLES = [
  {
    key: 'phishing' as const,
    url: 'http://sbi-kyc-verify.secure-login-update.xyz/auth?redirect=https://bit.ly/3xFake',
  },
  {
    key: 'ipApk' as const,
    url: 'http://192.168.45.12:8080/portal/e-challan-update.apk',
  },
  {
    key: 'official' as const,
    url: 'https://cybercrime.gov.in/',
  },
];

export function UrlAnalyzerView({ onReportGenerated, onNavigate }: UrlAnalyzerViewProps) {
  const { t } = useLanguage();
  const [urlInput, setUrlInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisReport | null>(null);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed) {
      setError(t.urlAnalyzer.errorEmpty);
      return;
    }
    if (trimmed.length > 2048) {
      setError(t.urlAnalyzer.errorTooLong);
      return;
    }

    setError(null);
    setIsAnalyzing(true);
    try {
      const res = await fetch('/api/analyze/url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: trimmed }),
      });
      if (res.ok) {
        const data = (await res.json()) as { report: AnalysisReport };
        setResult(data.report);
        onReportGenerated(data.report);
        return;
      }
      if (res.status === 429 || res.status === 400) {
        const errData = (await res.json()) as { error?: string };
        setError(errData.error || t.urlAnalyzer.errorRejected);
        return;
      }
    } catch {
      // Fall back to local static rule engine if offline
    } finally {
      setIsAnalyzing(false);
    }

    const report = analyzeUrl({ url: trimmed });
    setResult(report);
    onReportGenerated(report);
  };

  const handleSample = (sampleUrl: string) => {
    setUrlInput(sampleUrl);
    setError(null);
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs text-cyan-300 font-medium">
          <Link2 className="h-4 w-4" />
          <span>{t.urlAnalyzer.badge}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-50">{t.urlAnalyzer.title}</h1>
        <p className="text-sm text-slate-400 max-w-3xl leading-relaxed">
          {t.urlAnalyzer.subtitle}
        </p>
      </div>

      <form onSubmit={handleAnalyze} className="cyber-panel rounded-xl p-6 space-y-5">
        <div className="space-y-2">
          <label htmlFor="url-input" className="block text-sm font-medium text-slate-200">
            {t.urlAnalyzer.inputLabel}
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="url-input"
              type="text"
              maxLength={2048}
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder={t.urlAnalyzer.placeholder}
              className="flex-1 rounded-lg border border-slate-700 bg-[#070b17] px-4 py-3 font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
            />
            <button
              type="submit"
              disabled={isAnalyzing}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-3 text-sm font-semibold text-white hover:from-blue-500 hover:to-cyan-400 disabled:opacity-60 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{t.urlAnalyzer.inspecting}</span>
                </>
              ) : (
                <>
                  <Shield className="h-4 w-4" />
                  <span>{t.urlAnalyzer.analyzeBtn}</span>
                </>
              )}
            </button>
          </div>
          {error && <p className="text-xs text-rose-400">{error}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-800/80">
          <span className="text-xs text-slate-400 mr-1">{t.urlAnalyzer.samplesLabel}</span>
          {URL_SAMPLES.map((sample) => (
            <button
              key={sample.key}
              type="button"
              onClick={() => handleSample(sample.url)}
              className="rounded-md border border-slate-700/90 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-cyan-400/50 hover:text-cyan-200 transition-colors cursor-pointer"
            >
              {t.urlAnalyzer.samples[sample.key]}
            </button>
          ))}
        </div>
      </form>

      {isAnalyzing && (
        <div className="cyber-panel rounded-xl p-8 text-center space-y-3">
          <Loader2 className="h-7 w-7 animate-spin text-cyan-400 mx-auto" />
          <p className="text-sm font-medium text-slate-200">
            {t.urlAnalyzer.loadingTitle}
          </p>
          <p className="text-xs text-slate-400">{t.urlAnalyzer.loadingSub}</p>
        </div>
      )}

      {!isAnalyzing && result && (
        <RiskResultCard
          report={result}
          onReset={() => {
            setResult(null);
            setUrlInput('');
          }}
          onNavigateReporting={() => onNavigate('reporting')}
        />
      )}
    </div>
  );
}
