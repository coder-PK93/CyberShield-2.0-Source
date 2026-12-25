import React, { useState } from 'react';
import {
  ArrowLeft,
  Eye,
  FileText,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import { AnalysisCategory, AnalysisReport, AppPage, RiskLevel } from '@/src/types/security';
import { RiskSeverityTag } from '@/src/components/RiskVisuals';
import { RiskResultCard } from '@/src/components/RiskResultCard';
import { computeRiskHistoryStats } from '@/src/engine/riskAssessmentEngine';
import { useLanguage } from '@/src/i18n/LanguageContext';
import { formatTemplate } from '@/src/i18n/types';

interface ReportHistoryViewProps {
  reports: AnalysisReport[];
  selectedReport: AnalysisReport | null;
  onSelectReport: (report: AnalysisReport | null) => void;
  onDeleteReport: (id: string) => void;
  onClearAll: () => void;
  onRestoreSamples: () => void;
  onNavigate: (page: AppPage) => void;
}

export function ReportHistoryView({
  reports,
  selectedReport,
  onSelectReport,
  onDeleteReport,
  onClearAll,
  onRestoreSamples,
  onNavigate,
}: ReportHistoryViewProps) {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | AnalysisCategory>('all');
  const [riskFilter, setRiskFilter] = useState<'all' | RiskLevel>('all');
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  if (selectedReport) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelectReport(null)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-cyan-200 transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{t.reportHistory.backToList}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onDeleteReport(selectedReport.id);
              onSelectReport(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-medium text-rose-200 hover:bg-rose-500/20 transition-colors cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{t.reportHistory.deleteThisReport}</span>
          </button>
        </div>

        <RiskResultCard
          report={selectedReport}
          onNavigateReporting={() => onNavigate('reporting')}
        />
      </div>
    );
  }

  const historyStats = computeRiskHistoryStats(reports);

  const filtered = reports.filter((r) => {
    if (categoryFilter !== 'all' && r.category !== categoryFilter) return false;
    if (riskFilter !== 'all' && r.riskLevel !== riskFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        r.title.toLowerCase().includes(q) ||
        r.sanitizedPreview.toLowerCase().includes(q) ||
        r.categoryLabel.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-50">{t.reportHistory.title}</h1>
          <p className="text-sm text-slate-400">
            {t.reportHistory.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {reports.length === 0 && (
            <button
              type="button"
              onClick={onRestoreSamples}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/50 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.reportHistory.loadSamples}</span>
            </button>
          )}
          {reports.length > 0 && !confirmClearAll && (
            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-200 hover:bg-rose-500/20 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{t.reportHistory.clearAll}</span>
            </button>
          )}
          {confirmClearAll && (
            <div className="flex items-center gap-2 rounded-lg border border-rose-500/50 bg-rose-950/40 px-3 py-1.5">
              <span className="text-xs text-rose-200">
                {formatTemplate(t.reportHistory.confirmDeleteAll, { count: reports.length })}
              </span>
              <button
                type="button"
                onClick={() => {
                  onClearAll();
                  setConfirmClearAll(false);
                }}
                className="rounded bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-500 cursor-pointer"
              >
                {t.common.confirm}
              </button>
              <button
                type="button"
                onClick={() => setConfirmClearAll(false)}
                className="rounded border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:text-white cursor-pointer"
              >
                {t.common.cancel}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Risk History Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="cyber-panel rounded-xl px-4 py-3 space-y-0.5">
          <div className="text-[11px] text-slate-400">{t.risk.totalReports}</div>
          <div className="font-mono text-xl font-semibold text-slate-50 tabular-nums">
            {historyStats.totalAnalyses}
          </div>
        </div>
        <div className="cyber-panel rounded-xl px-4 py-3 space-y-0.5 border-emerald-500/20">
          <div className="text-[11px] text-emerald-300/90">{t.risk.lowCount}</div>
          <div className="font-mono text-xl font-semibold text-emerald-300 tabular-nums">
            {historyStats.lowCount}
          </div>
        </div>
        <div className="cyber-panel rounded-xl px-4 py-3 space-y-0.5 border-amber-500/20">
          <div className="text-[11px] text-amber-300/90">{t.risk.mediumCount}</div>
          <div className="font-mono text-xl font-semibold text-amber-300 tabular-nums">
            {historyStats.mediumCount}
          </div>
        </div>
        <div className="cyber-panel rounded-xl px-4 py-3 space-y-0.5 border-rose-500/25">
          <div className="text-[11px] text-rose-300/90">{t.risk.highCount}</div>
          <div className="font-mono text-xl font-semibold text-rose-300 tabular-nums">
            {historyStats.highCount}
          </div>
        </div>
        <div className="cyber-panel rounded-xl px-4 py-3 space-y-0.5 col-span-2 sm:col-span-1">
          <div className="text-[11px] text-slate-400">{t.risk.averageRiskScore}</div>
          <div className="font-mono text-xl font-semibold text-cyan-300 tabular-nums">
            {historyStats.averageRiskScore !== null ? `${historyStats.averageRiskScore}%` : '—'}
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="cyber-panel rounded-xl p-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.reportHistory.searchPlaceholder}
            className="w-full rounded-lg border border-slate-800 bg-[#070b17] pl-10 pr-4 py-2 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label={t.reportHistory.filterCategoryAria}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'all' | AnalysisCategory)}
            className="rounded-lg border border-slate-800 bg-[#070b17] px-3 py-2 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none"
          >
            <option value="all">{t.categories.all}</option>
            <option value="url">{t.categories.url}</option>
            <option value="qr">{t.categories.qr}</option>
            <option value="phishing_msg">{t.categories.phishing_msg}</option>
            <option value="app_risk">{t.categories.app_risk}</option>
          </select>

          <select
            aria-label={t.reportHistory.filterRiskAria}
            value={riskFilter}
            onChange={(e) => setRiskFilter(e.target.value as 'all' | RiskLevel)}
            className="rounded-lg border border-slate-800 bg-[#070b17] px-3 py-2 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none"
          >
            <option value="all">{t.reportHistory.allRiskLevels}</option>
            <option value="HIGH">{t.risk.HIGH}</option>
            <option value="MEDIUM">{t.risk.MEDIUM}</option>
            <option value="LOW">{t.risk.LOW}</option>
            <option value="UNDETERMINED">{t.risk.UNDETERMINED}</option>
          </select>
        </div>
      </div>

      {/* Reports List */}
      {filtered.length === 0 ? (
        <div className="cyber-panel rounded-xl p-12 text-center space-y-3">
          <FileText className="h-10 w-10 text-slate-500 mx-auto" />
          <p className="text-base font-semibold text-slate-200">
            {reports.length === 0 ? t.reportHistory.emptyNoneTitle : t.reportHistory.emptyMatchTitle}
          </p>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            {reports.length === 0
              ? t.reportHistory.emptyNoneDesc
              : t.reportHistory.emptyMatchDesc}
          </p>
          {reports.length === 0 && (
            <button
              type="button"
              onClick={() => onNavigate('url-analyzer')}
              className="mt-2 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500 cursor-pointer"
            >
              <span>{t.reportHistory.startAnalysisBtn}</span>
            </button>
          )}
        </div>
      ) : (
        <div className="cyber-panel rounded-xl divide-y divide-slate-800/80 overflow-hidden">
          {filtered.map((rep) => (
            <div
              key={rep.id}
              className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-900/40 transition-colors"
            >
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                  <span className="text-cyan-300 font-medium">{t.categories[rep.category]}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {new Date(rep.createdAt).toLocaleString()}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {rep.riskPercentage !== null
                      ? formatTemplate(t.reportHistory.scoreLabel, {
                          score: `${rep.riskPercentage}%`,
                          max: '100%',
                        })
                      : t.risk.unableToDetermine}
                  </span>
                  {rep.isEducationalSample && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-violet-300">{t.common.educationalSample}</span>
                    </>
                  )}
                </div>

                <h3 className="text-base font-semibold text-slate-100 truncate">{rep.title}</h3>
                <p className="font-mono text-xs text-slate-400 truncate">{rep.sanitizedPreview}</p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <RiskSeverityTag level={rep.riskLevel} compact percentage={rep.riskPercentage} />
                <button
                  type="button"
                  onClick={() => onSelectReport(rep)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-cyan-200 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>{t.reportHistory.viewDetails}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteReport(rep.id)}
                  aria-label={formatTemplate(t.reportHistory.deleteReportAria, { title: rep.title })}
                  className="rounded-lg border border-slate-800 bg-slate-950 p-2 text-slate-400 hover:border-rose-500/40 hover:text-rose-300 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
