import React from 'react';
import {
  AlertTriangle,
  Building2,
  Camera,
  ExternalLink,
  FileCheck2,
  PhoneCall,
  ShieldAlert,
} from 'lucide-react';
import { useLanguage } from '@/src/i18n/LanguageContext';

export function CybercrimeReportingView() {
  const { t } = useLanguage();

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs text-rose-300 font-medium">
          <ShieldAlert className="h-4 w-4" />
          <span>{t.reporting.badge}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-50">
          {t.reporting.title}
        </h1>
        <p className="text-sm text-slate-400 max-w-3xl leading-relaxed">
          {t.reporting.subtitle}
        </p>
      </div>

      {/* Primary Official Channels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="cyber-glass rounded-xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-rose-300">
              {t.reporting.helplineLabel}
            </span>
            <PhoneCall className="h-6 w-6 text-rose-400" />
          </div>
          <div className="font-mono text-4xl sm:text-5xl font-bold text-slate-50 tabular-nums">
            1930
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            {t.reporting.helplineDesc}
          </p>
          <a
            href="tel:1930"
            className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-rose-500 transition-colors"
          >
            <PhoneCall className="h-4 w-4" />
            <span>{t.reporting.callBtn}</span>
          </a>
        </div>

        <div className="cyber-glass rounded-xl p-6 sm:p-8 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-cyan-300">
              {t.reporting.portalLabel}
            </span>
            <ExternalLink className="h-6 w-6 text-cyan-400" />
          </div>
          <div className="font-mono text-xl sm:text-2xl font-bold text-slate-50 break-all">
            https://cybercrime.gov.in/
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            {t.reporting.portalDesc}
          </p>
          <a
            href="https://cybercrime.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 transition-colors"
          >
            <span>{t.reporting.openPortalBtn}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Emergency Response Steps */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="cyber-panel rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-slate-100 font-semibold">
            <AlertTriangle className="h-5 w-5 text-amber-400" />
            <h2>{t.reporting.emergencyHeading}</h2>
          </div>
          <ol className="space-y-3 text-sm text-slate-300">
            {t.reporting.emergencySteps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="font-mono text-xs text-cyan-400 mt-0.5 tabular-nums">
                  0{idx + 1}.
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="cyber-panel rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-slate-100 font-semibold">
            <Building2 className="h-5 w-5 text-blue-400" />
            <h2>{t.reporting.bankHeading}</h2>
          </div>
          <ul className="space-y-3 text-sm text-slate-300">
            {t.reporting.bankTips.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-blue-400 shrink-0" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="cyber-panel rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-slate-100 font-semibold">
            <Camera className="h-5 w-5 text-cyan-400" />
            <h2>{t.reporting.evidenceHeading}</h2>
          </div>
          <ul className="space-y-3 text-sm text-slate-300">
            {t.reporting.evidenceTips.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <FileCheck2 className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
