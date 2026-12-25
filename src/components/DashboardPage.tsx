import React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  Gauge,
  Info,
  ShieldCheck,
} from 'lucide-react';
import { AnalysisReport, AppPage, SecurityDashboardStats } from '@/src/types/security';
import {
  RecentRiskTrendChart,
  RiskDistributionChart,
  RiskSeverityTag,
} from '@/src/components/RiskVisuals';
import { useLanguage } from '@/src/i18n/LanguageContext';
import { formatTemplate } from '@/src/i18n/types';

interface DashboardPageProps {
  stats: SecurityDashboardStats;
  reports: AnalysisReport[];
  onNavigate: (page: AppPage) => void;
  onSelectReport: (report: AnalysisReport) => void;
}

export function DashboardPage({
  stats,
  reports,
  onNavigate,
  onSelectReport,
}: DashboardPageProps) {
  const { t } = useLanguage();

  const categoryBreakdown = [
    {
      label: t.dashboard.breakdown.url,
      count: stats.urlCount,
      color: 'bg-cyan-400',
      target: 'url-analyzer' as AppPage,
    },
    {
      label: t.dashboard.breakdown.qr,
      count: stats.qrAnalysesCount,
      color: 'bg-blue-400',
      target: 'qr-scanner' as AppPage,
    },
    {
      label: t.dashboard.breakdown.phishing,
      count: stats.phishingCount,
      color: 'bg-sky-400',
      target: 'phishing-analyzer' as AppPage,
    },
    {
      label: t.dashboard.breakdown.app,
      count: stats.appRiskCount,
      color: 'bg-indigo-400',
      target: 'app-awareness' as AppPage,
    },
  ];

  const maxCatCount = Math.max(1, ...categoryBreakdown.map((c) => c.count));

  const avgRiskColor =
    stats.averageRiskScore === null
      ? 'text-slate-300'
      : stats.averageRiskScore >= 61
        ? 'text-rose-300'
        : stats.averageRiskScore >= 31
          ? 'text-amber-300'
          : 'text-emerald-300';

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-50">{t.dashboard.title}</h1>
          <p className="text-sm text-slate-400 mt-1">{t.dashboard.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('url-analyzer')}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{t.dashboard.newCheck}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Heuristic Indicator vs Verified Threat Distinction */}
      <div className="rounded-xl border border-cyan-500/25 bg-cyan-950/20 p-4 sm:p-5 flex items-start gap-3">
        <Info className="h-5 w-5 text-cyan-300 shrink-0 mt-0.5" />
        <div className="space-y-1 text-xs sm:text-sm">
          <p className="font-semibold text-cyan-200">{t.dashboard.disclaimerTitle}</p>
          <p className="text-slate-300 leading-relaxed">{t.dashboard.disclaimerBody}</p>
        </div>
      </div>

      {/* Risk History KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="cyber-panel rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{t.dashboard.kpis.totalAnalyses}</span>
            <Activity className="h-4 w-4 text-cyan-400 shrink-0" />
          </div>
          <div className="font-mono text-2xl font-semibold text-slate-50 tabular-nums">
            {stats.totalAnalyses}
          </div>
          <p className="text-xs text-slate-400">{t.dashboard.kpis.totalAnalysesSub}</p>
        </div>

        <div className="cyber-panel rounded-xl p-5 space-y-2 border-emerald-500/20">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{t.dashboard.kpis.lowRisk}</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
          </div>
          <div className="font-mono text-2xl font-semibold text-emerald-300 tabular-nums">
            {stats.lowCount}
          </div>
          <p className="text-xs text-slate-400">{t.dashboard.kpis.lowRiskSub}</p>
        </div>

        <div className="cyber-panel rounded-xl p-5 space-y-2 border-amber-500/20">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{t.dashboard.kpis.mediumRisk}</span>
            <Info className="h-4 w-4 text-amber-400 shrink-0" />
          </div>
          <div className="font-mono text-2xl font-semibold text-amber-300 tabular-nums">
            {stats.mediumCount}
          </div>
          <p className="text-xs text-slate-400">{t.dashboard.kpis.mediumRiskSub}</p>
        </div>

        <div className="cyber-panel rounded-xl p-5 space-y-2 border-rose-500/25">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{t.dashboard.kpis.highRisk}</span>
            <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
          </div>
          <div className="font-mono text-2xl font-semibold text-rose-300 tabular-nums">
            {stats.highCount}
          </div>
          <p className="text-xs text-slate-400">{t.dashboard.kpis.highRiskSub}</p>
        </div>

        <div className="cyber-panel rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{t.dashboard.kpis.avgRisk}</span>
            <Gauge className="h-4 w-4 text-sky-400 shrink-0" />
          </div>
          <div className={`font-mono text-2xl font-semibold tabular-nums ${avgRiskColor}`}>
            {stats.averageRiskScore !== null ? `${stats.averageRiskScore}%` : '—'}
          </div>
          <p className="text-xs text-slate-400">{t.dashboard.kpis.avgRiskSub}</p>
        </div>

        <div className="cyber-panel rounded-xl p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{t.dashboard.kpis.awarenessScore}</span>
            <Award className="h-4 w-4 text-violet-400 shrink-0" />
          </div>
          <div className="font-mono text-2xl font-semibold text-cyan-300 tabular-nums">
            {stats.completedModulesCount > 0 ? `${stats.awarenessScorePercent}%` : '—'}
          </div>
          <p className="text-xs text-slate-400 tabular-nums">
            {formatTemplate(t.dashboard.kpis.quizzesCompletedSub, {
              done: stats.completedModulesCount,
              total: stats.totalModulesCount,
            })}
          </p>
        </div>
      </div>

      {/* Charts Row: Distribution Donut + Recent Scans % Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 cyber-panel rounded-xl p-6 space-y-5">
          <div className="border-b border-slate-800/80 pb-3">
            <h2 className="text-lg font-semibold text-slate-50">{t.dashboard.distributionTitle}</h2>
            <p className="text-xs text-slate-400 mt-0.5">{t.dashboard.distributionSub}</p>
          </div>
          <RiskDistributionChart distribution={stats.riskDistribution} />
        </div>

        <div className="lg:col-span-6 cyber-panel rounded-xl p-6 space-y-5">
          <div className="border-b border-slate-800/80 pb-3 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-slate-50">{t.risk.recentTrendTitle}</h2>
              <p className="text-xs text-slate-400 mt-0.5">{t.risk.recentTrendSub}</p>
            </div>
            {stats.averageRiskScore !== null && (
              <span className={`font-mono text-xs font-semibold tabular-nums shrink-0 ${avgRiskColor}`}>
                {t.risk.averageRiskScore}: {stats.averageRiskScore}%
              </span>
            )}
          </div>
          <RecentRiskTrendChart reports={reports} onSelectReport={onSelectReport} />
        </div>
      </div>

      {/* Module Breakdown + Training Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 cyber-panel rounded-xl p-6 space-y-5">
          <div className="border-b border-slate-800/80 pb-3">
            <h2 className="text-lg font-semibold text-slate-50">{t.dashboard.byModuleTitle}</h2>
            <p className="text-xs text-slate-400 mt-0.5">{t.dashboard.byModuleSub}</p>
          </div>
          <div className="space-y-3.5">
            {categoryBreakdown.map((item) => {
              const pct = Math.round((item.count / maxCatCount) * 100);
              return (
                <button
                  key={item.target}
                  type="button"
                  onClick={() => onNavigate(item.target)}
                  className="w-full text-left space-y-1.5 group cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-200 font-medium group-hover:text-cyan-300 transition-colors">
                      {item.label}
                    </span>
                    <span className="font-mono text-slate-300 tabular-nums">{item.count}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-800/90 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${item.color}`}
                      style={{
                        width: `${item.count > 0 ? Math.max(6, pct) : 0}%`,
                        transition: 'width 300ms cubic-bezier(0.16, 1, 0.3, 1)',
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-4 cyber-panel rounded-xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500/15 border border-violet-500/30 text-violet-300">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-semibold text-slate-50">{t.dashboard.trainingTitle}</h2>
            <p className="text-sm text-slate-400 leading-relaxed">{t.dashboard.trainingDesc}</p>
            <div className="pt-2 space-y-1.5">
              <div className="flex justify-between text-xs font-mono tabular-nums">
                <span className="text-slate-300">{t.dashboard.modulesCompletedLabel}</span>
                <span className="text-cyan-300">
                  {stats.completedModulesCount} / {stats.totalModulesCount}
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                  style={{
                    width: `${Math.round((stats.completedModulesCount / stats.totalModulesCount) * 100)}%`,
                  }}
                />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('learning-center')}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-violet-500 transition-colors cursor-pointer"
          >
            <span>{t.dashboard.continueLearning}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="cyber-panel rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-50">{t.dashboard.recentTitle}</h2>
            <p className="text-xs text-slate-400 mt-0.5">{t.dashboard.recentSub}</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('report-history')}
            className="text-xs font-medium text-cyan-300 hover:text-cyan-200 cursor-pointer shrink-0"
          >
            {t.dashboard.manageHistory}
          </button>
        </div>

        {reports.length === 0 ? (
          <div className="py-8 text-center space-y-3">
            <p className="text-sm text-slate-400">{t.dashboard.emptyLog}</p>
            <button
              type="button"
              onClick={() => onNavigate('url-analyzer')}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-700 cursor-pointer"
            >
              <span>{t.dashboard.runFirst}</span>
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {reports.slice(0, 6).map((rep) => (
              <div
                key={rep.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <span>{t.categories[rep.category]}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {new Date(rep.createdAt).toLocaleString()}
                    </span>
                    {rep.isEducationalSample && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-cyan-400">{t.common.educationalSample}</span>
                      </>
                    )}
                  </div>
                  <p className="text-sm font-medium text-slate-100 truncate">{rep.title}</p>
                  <p className="font-mono text-xs text-slate-400 truncate">{rep.sanitizedPreview}</p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <RiskSeverityTag
                    level={rep.riskLevel}
                    compact
                    percentage={rep.riskPercentage}
                  />
                  <button
                    type="button"
                    onClick={() => onSelectReport(rep)}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-cyan-200 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t.common.inspect}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
