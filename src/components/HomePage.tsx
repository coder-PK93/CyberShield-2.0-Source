import React, { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  FileWarning,
  Link2,
  MailWarning,
  PhoneForwarded,
  QrCode,
  Shield,
  Smartphone,
} from 'lucide-react';
import { AppPage } from '@/src/types/security';
import { RiskClassificationScale } from '@/src/components/RiskVisuals';
import { useLanguage } from '@/src/i18n/LanguageContext';
import { formatTemplate } from '@/src/i18n/types';

interface HomePageProps {
  onNavigate: (page: AppPage) => void;
  totalReportsCount: number;
}

export function HomePage({ onNavigate, totalReportsCount }: HomePageProps) {
  const { t } = useLanguage();
  const [heroImgError, setHeroImgError] = useState(false);

  const securityModules: Array<{
    page: AppPage;
    title: string;
    description: string;
    ruleFocus: string;
    Icon: React.ComponentType<{ className?: string }>;
    accentClass: string;
  }> = [
    {
      page: 'url-analyzer',
      title: t.home.modules.url.title,
      description: t.home.modules.url.description,
      ruleFocus: t.home.modules.url.ruleFocus,
      Icon: Link2,
      accentClass: 'text-cyan-400',
    },
    {
      page: 'qr-scanner',
      title: t.home.modules.qr.title,
      description: t.home.modules.qr.description,
      ruleFocus: t.home.modules.qr.ruleFocus,
      Icon: QrCode,
      accentClass: 'text-blue-400',
    },
    {
      page: 'phishing-analyzer',
      title: t.home.modules.phishing.title,
      description: t.home.modules.phishing.description,
      ruleFocus: t.home.modules.phishing.ruleFocus,
      Icon: MailWarning,
      accentClass: 'text-cyan-400',
    },
    {
      page: 'app-awareness',
      title: t.home.modules.app.title,
      description: t.home.modules.app.description,
      ruleFocus: t.home.modules.app.ruleFocus,
      Icon: Smartphone,
      accentClass: 'text-blue-400',
    },
  ];

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="cyber-glass rounded-2xl p-6 sm:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 shrink-0">
                  <Shield className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-xs font-medium text-cyan-300">{t.home.badgeTitle}</span>
                  <div className="text-xs text-slate-400">{t.home.badgeSubtitle}</div>
                </div>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-slate-50 leading-tight text-balance">
                {t.home.heroTitle}
              </h1>

              <p className="text-base text-slate-300 leading-relaxed max-w-2xl">
                {t.home.heroSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('url-analyzer')}
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-950/50 hover:from-blue-500 hover:to-cyan-400 transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{t.home.ctaStart}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('learning-center')}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/90 px-5 py-3 text-sm font-medium text-slate-200 hover:border-cyan-400/40 hover:text-cyan-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BookOpen className="h-4 w-4 text-violet-400" />
                <span>{t.home.ctaLearning}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('reporting')}
                className="inline-flex items-center gap-2 rounded-lg border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-200 hover:bg-rose-500/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <PhoneForwarded className="h-4 w-4" />
                <span>{t.home.ctaHelpline}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 flex">
            <div className="relative w-full min-h-[240px] lg:h-full rounded-xl overflow-hidden border border-slate-800/90 bg-[#070b17]">
              {!heroImgError ? (
                <img
                  src="/src/assets/images/hero_cybershield_emblem_1795680187408.jpg"
                  alt={t.home.heroImgAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full flex flex-col items-center justify-center p-6 bg-gradient-to-br from-slate-900 via-[#0a1229] to-cyan-950/40 text-center">
                  <Shield className="h-14 w-14 text-cyan-400 mb-3" />
                  <p className="font-display text-lg font-semibold text-slate-100">
                    {t.home.heroFallbackTitle}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">{t.home.heroFallbackSub}</p>
                </div>
              )}
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#060913]/85 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2 text-xs text-slate-200">
                <span className="font-medium truncate">{t.home.heroModulesCount}</span>
                <span className="font-mono tabular-nums text-cyan-300 shrink-0">
                  {formatTemplate(t.home.savedReportsCount, { count: totalReportsCount })}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Column Awareness Statistics Strip */}
      <section aria-label="Cybersecurity Awareness Statistics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="cyber-panel rounded-xl p-5 space-y-1.5">
          <div className="font-mono text-2xl font-semibold text-cyan-300 tabular-nums">1930</div>
          <div className="text-sm font-semibold text-slate-100">{t.home.stats.helplineTitle}</div>
          <p className="text-xs text-slate-400 leading-relaxed">{t.home.stats.helplineDesc}</p>
        </div>

        <div className="cyber-panel rounded-xl p-5 space-y-1.5">
          <div className="font-mono text-2xl font-semibold text-blue-300 tabular-nums">
            {t.home.stats.modulesValue}
          </div>
          <div className="text-sm font-semibold text-slate-100">{t.home.stats.modulesTitle}</div>
          <p className="text-xs text-slate-400 leading-relaxed">{t.home.stats.modulesDesc}</p>
        </div>

        <div className="cyber-panel rounded-xl p-5 space-y-1.5">
          <div className="font-mono text-2xl font-semibold text-violet-300 tabular-nums">
            {t.home.stats.localValue}
          </div>
          <div className="text-sm font-semibold text-slate-100">{t.home.stats.localTitle}</div>
          <p className="text-xs text-slate-400 leading-relaxed">{t.home.stats.localDesc}</p>
        </div>

        <div className="cyber-panel rounded-xl p-5 space-y-1.5">
          <div className="font-mono text-2xl font-semibold text-amber-300 tabular-nums">
            {t.home.stats.guessworkValue}
          </div>
          <div className="text-sm font-semibold text-slate-100">{t.home.stats.guessworkTitle}</div>
          <p className="text-xs text-slate-400 leading-relaxed">{t.home.stats.guessworkDesc}</p>
        </div>
      </section>

      {/* Risk Percentage Classification Guide (0–100%) */}
      <div className="cyber-panel rounded-xl p-5 sm:p-6">
        <RiskClassificationScale />
      </div>

      {/* Security Analysis Modules Grid */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-semibold text-slate-50">{t.home.modulesHeading}</h2>
            <p className="text-sm text-slate-400 mt-1">{t.home.modulesSubheading}</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="text-sm font-medium text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <span>{t.home.viewDashboard}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {securityModules.map((mod) => {
            const Icon = mod.Icon;
            return (
              <button
                key={mod.page}
                type="button"
                onClick={() => onNavigate(mod.page)}
                className="cyber-panel cyber-panel-hover rounded-xl p-6 text-left flex flex-col justify-between gap-5 cursor-pointer group"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900 border border-slate-800 ${mod.accentClass} shrink-0`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs text-slate-400 text-right">{mod.ruleFocus}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-100 group-hover:text-cyan-300 transition-colors">
                    {mod.title}
                  </h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{mod.description}</p>
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
                  <span>{t.home.openAnalyzer}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent Threat Awareness & Essential Tips */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 cyber-panel rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
            <div>
              <h2 className="text-xl font-semibold text-slate-50">{t.home.briefingsHeading}</h2>
              <p className="text-xs text-slate-400 mt-0.5">{t.home.briefingsSubheading}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('learning-center')}
              className="text-xs font-medium text-cyan-300 hover:text-cyan-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.home.studyAllModules}
            </button>
          </div>

          <div className="divide-y divide-slate-800/80">
            {t.home.advisories.map((item, idx) => (
              <div key={idx} className="py-4 first:pt-0 last:pb-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span className="text-cyan-300 font-medium">{item.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-rose-300 font-semibold">
                    {item.severity} {t.home.awarenessSuffix}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-slate-100">{item.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{item.summary}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 cyber-panel rounded-xl p-6 space-y-5">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold text-slate-50">{t.home.rulesHeading}</h2>
            <p className="text-xs text-slate-400">{t.home.rulesSubheading}</p>
          </div>

          <ul className="space-y-4 text-sm text-slate-300">
            {t.home.rules.map((rule, idx) => (
              <li key={idx} className="space-y-1">
                <div className="font-semibold text-slate-100">{rule.title}</div>
                <p className="text-xs text-slate-400 leading-relaxed">{rule.desc}</p>
              </li>
            ))}
          </ul>

          <div className="pt-2 border-t border-slate-800/80 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => onNavigate('report-history')}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-xs font-medium text-slate-200 hover:border-cyan-400/40 transition-colors cursor-pointer"
            >
              <FileWarning className="h-4 w-4 text-cyan-400" />
              <span>{t.home.browseHistory}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
