import React, { useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  Check,
  Copy,
  Info,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
} from 'lucide-react';
import { AnalysisReport } from '@/src/types/security';
import {
  RISK_STYLES,
  RiskClassificationScale,
  RiskMeterGauge,
  RiskSeverityTag,
} from '@/src/components/RiskVisuals';
import { useLanguage } from '@/src/i18n/LanguageContext';
import { formatTemplate } from '@/src/i18n/types';

interface RiskResultCardProps {
  report: AnalysisReport;
  onReset?: () => void;
  onNavigateReporting?: () => void;
}

function HighlightedPreview({ text, tokens }: { text: string; tokens?: string[] }) {
  if (!tokens || tokens.length === 0 || text.length > 2000) {
    return (
      <p className="font-mono text-xs sm:text-sm text-slate-200 break-words leading-relaxed">
        {text}
      </p>
    );
  }

  const boundedTokens = Array.from(
    new Set(
      tokens
        .map((t) => t.trim())
        .filter((t) => t.length > 1 && t.length <= 120)
    )
  ).slice(0, 20);

  const escaped = boundedTokens.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

  if (escaped.length === 0) {
    return (
      <p className="font-mono text-xs sm:text-sm text-slate-200 break-words leading-relaxed">
        {text}
      </p>
    );
  }

  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);

  return (
    <p className="font-mono text-xs sm:text-sm text-slate-200 break-words leading-relaxed">
      {parts.map((part, idx) => {
        const isMatch = boundedTokens.some((tok) => tok.toLowerCase() === part.toLowerCase());
        return isMatch ? (
          <mark
            key={idx}
            className="rounded bg-rose-500/25 px-1 py-0.5 text-rose-200 border border-rose-500/40"
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        );
      })}
    </p>
  );
}

export function RiskResultCard({ report, onReset, onNavigateReporting }: RiskResultCardProps) {
  const { t } = useLanguage();
  const [copiedDest, setCopiedDest] = useState(false);
  const [showVisitCaution, setShowVisitCaution] = useState(false);

  const isUndetermined =
    report.riskPercentage === null || report.riskLevel === 'UNDETERMINED';
  const effectiveLevel = isUndetermined ? 'UNDETERMINED' : report.riskLevel;
  const style = RISK_STYLES[effectiveLevel];
  const isActionableThreat = effectiveLevel === 'HIGH';

  const localizedBasisLabel = isUndetermined
    ? t.risk.basisUndetermined
    : formatTemplate(t.risk.basisTemplate, {
        level: t.risk[effectiveLevel],
        count: report.indicators.length,
      });

  const localizedCalcExplanation = (() => {
    if (isUndetermined) {
      return t.risk.calcUndetermined;
    }
    if (report.indicators.length === 0) {
      return t.risk.calcZero;
    }
    const expr = report.indicators
      .map((ind) => `${ind.ruleCode} (+${ind.severityWeight}%)`)
      .join(' + ');
    const raw = report.indicators.reduce((sum, ind) => sum + ind.severityWeight, 0);
    if (raw > 100) {
      return formatTemplate(t.risk.calcCapped, { expr, raw });
    }
    return formatTemplate(t.risk.calcTotal, {
      expr,
      pct: report.riskPercentage ?? raw,
    });
  })();

  const localizedRecommendations = t.risk.tierRecommendations[effectiveLevel];

  const handleCopyPlainText = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedDest(true);
      setTimeout(() => setCopiedDest(false), 1800);
    } catch {
      // Clipboard fallback ignored cleanly
    }
  };

  return (
    <section
      aria-label="Heuristic Risk Assessment Results"
      className="cyber-panel rounded-xl p-6 sm:p-8 space-y-8"
    >
      {/* Top Assessment Header */}
      <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="text-cyan-300 font-medium">{t.categories[report.category]}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {new Date(report.createdAt).toLocaleString()}
            </span>
            <span aria-hidden="true">·</span>
            <span className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] font-medium text-slate-300">
              {t.risk.heuristicBadge}
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-semibold text-slate-50">{report.title}</h3>
          <p className={`text-sm font-medium ${style.text}`}>{localizedBasisLabel}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {isActionableThreat && onNavigateReporting && (
            <button
              type="button"
              onClick={onNavigateReporting}
              className="inline-flex items-center gap-2 rounded-lg border border-rose-500/40 bg-rose-500/15 px-4 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/25 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShieldAlert className="h-4 w-4" />
              <span>{t.resultCard.howToReport}</span>
            </button>
          )}
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-medium text-slate-200 hover:border-cyan-500/40 hover:text-cyan-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>{t.resultCard.runNewCheck}</span>
            </button>
          )}
        </div>
      </div>

      {/* Circular Gauge + Inspected Input Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 rounded-xl bg-[#070b17] border border-slate-800/80 p-5">
          <RiskMeterGauge
            score={report.riskPercentage}
            riskLevel={effectiveLevel}
            statusLabel={t.risk.statuses[effectiveLevel]}
          />
        </div>

        <div className="lg:col-span-8 space-y-5">
          {/* Plain-text QR Destination with pre-visit caution */}
          {report.extractedDestination && (
            <div className="rounded-lg bg-[#070b17] border border-slate-800 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-cyan-300">
                  {t.resultCard.decodedQrHeader}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopyPlainText(report.extractedDestination!)}
                  className="inline-flex items-center gap-1.5 text-xs text-slate-300 hover:text-cyan-300 transition-colors cursor-pointer"
                >
                  {copiedDest ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copiedDest ? t.common.copied : t.common.copyText}</span>
                </button>
              </div>
              <pre className="overflow-x-auto rounded bg-slate-950/90 p-3 font-mono text-xs text-slate-100 border border-slate-800/80 whitespace-pre-wrap break-all">
                {report.extractedDestination}
              </pre>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <p className="text-xs text-amber-300/90 flex items-center gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                  <span>{t.resultCard.qrWarning}</span>
                </p>
                {/^https?:\/\//i.test(report.extractedDestination) && (
                  <button
                    type="button"
                    onClick={() => setShowVisitCaution((prev) => !prev)}
                    className="text-xs font-medium text-slate-300 underline underline-offset-4 hover:text-cyan-300 cursor-pointer"
                  >
                    {showVisitCaution
                      ? t.resultCard.hideVisitCaution
                      : t.resultCard.manualVisitCaution}
                  </button>
                )}
              </div>
              {showVisitCaution && (
                <div className="rounded-md bg-amber-500/10 border border-amber-500/30 p-3 text-xs text-amber-200 space-y-1.5">
                  <p className="font-semibold">{t.resultCard.preVisitTitle}</p>
                  <p>{t.resultCard.preVisitBody}</p>
                </div>
              )}
            </div>
          )}

          {/* Sanitized Preview with highlighted tokens */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-slate-400">
              {t.resultCard.sanitizedPreviewHeader}
            </h4>
            <div className="rounded-lg bg-[#070b17] border border-slate-800/90 p-4">
              <HighlightedPreview
                text={report.sanitizedPreview}
                tokens={report.highlightedTokens}
              />
            </div>
          </div>

          {/* Score Calculation Explanation Card */}
          <div className="rounded-lg bg-[#070b17] border border-cyan-500/25 p-4 space-y-1.5">
            <h4 className="text-xs font-semibold text-cyan-300 flex items-center gap-1.5">
              <Calculator className="h-3.5 w-3.5 shrink-0" />
              <span>{t.risk.calculationHeader}</span>
            </h4>
            <p className="font-mono text-xs text-slate-300 leading-relaxed">
              {localizedCalcExplanation}
            </p>
          </div>

          {/* Reasons Behind Risk Assessment */}
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-slate-100">{t.resultCard.reasonsHeader}</h4>
            <ul className="space-y-2 text-sm text-slate-300">
              {report.reasonsSummary.map((reason, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span
                    className={`mt-1.5 h-1.5 w-1.5 rounded-full shrink-0 ${style.bar}`}
                    aria-hidden="true"
                  />
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* 0–100% Risk Classification Scale */}
      <RiskClassificationScale activeLevel={effectiveLevel} />

      {/* Heuristic vs Verified Threat Intelligence Notice */}
      <div className="rounded-lg border border-slate-700/80 bg-slate-900/60 p-4 flex items-start gap-3">
        <Info className="h-4 w-4 text-cyan-300 shrink-0 mt-0.5" />
        <div className="space-y-0.5 text-xs text-slate-300 leading-relaxed">
          <p className="font-semibold text-slate-100">{t.risk.heuristicNoticeTitle}</p>
          <p>{t.risk.heuristicNoticeBody}</p>
        </div>
      </div>

      {/* Detected Warning Indicators Table / Breakdown */}
      <div className="space-y-4 border-t border-slate-800/80 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-base font-semibold text-slate-100">
            {formatTemplate(t.resultCard.indicatorsHeader, { count: report.indicators.length })}
          </h4>
          <span className="text-xs text-slate-400 font-mono tabular-nums">
            {isUndetermined
              ? t.risk.unableToDetermine
              : formatTemplate(t.resultCard.totalRuleWeight, {
                  score: `${report.riskPercentage}%`,
                  max: '100%',
                })}
          </span>
        </div>

        {isUndetermined ? (
          <div className="rounded-lg bg-[#070b17] border border-slate-700 p-5 flex items-start gap-3">
            <ShieldQuestion className="h-5 w-5 text-slate-300 shrink-0 mt-0.5" />
            <div className="space-y-1 text-sm">
              <p className="font-medium text-slate-100">{t.risk.unableToDetermine}</p>
              <p className="text-slate-400">
                {report.reasonsSummary[0] || t.risk.statuses.UNDETERMINED}
              </p>
            </div>
          </div>
        ) : report.indicators.length === 0 ? (
          <div className="rounded-lg bg-[#070b17] border border-emerald-500/25 p-5 flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-sm">
              <p className="font-medium text-slate-100">{t.resultCard.noIndicatorsTitle}</p>
              <p className="text-slate-400">{t.resultCard.noIndicatorsBody}</p>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80 rounded-lg border border-slate-800 bg-[#070b17] overflow-hidden">
            {report.indicators.map((ind) => (
              <div key={ind.id} className="p-4 sm:p-5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-xs text-slate-400">{ind.ruleCode}</span>
                    <span className="font-semibold text-sm text-slate-100">{ind.ruleName}</span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono text-xs text-slate-300 tabular-nums">
                      +{ind.severityWeight}%
                    </span>
                    <RiskSeverityTag level={ind.severity} compact />
                  </div>
                </div>

                {ind.matchedValue && (
                  <p className="font-mono text-xs text-cyan-300/90 break-all">
                    {t.resultCard.matchedSignal} {ind.matchedValue}
                  </p>
                )}

                <p className="text-sm text-slate-300 leading-relaxed">{ind.explanation}</p>
                <p className="text-xs text-slate-400">
                  <span className="font-semibold text-slate-200">
                    {t.resultCard.recommendedAction}
                  </span>{' '}
                  {ind.recommendation}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recommendations & Module Limitations */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-800/80 pt-6">
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-cyan-300 flex items-center gap-2">
            <ShieldCheck className="h-4 w-4" />
            <span>{t.resultCard.recommendedActionsHeader}</span>
          </h4>
          <ul className="space-y-2 text-sm text-slate-300">
            {localizedRecommendations.map((rec, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span className="font-mono text-xs text-cyan-400 mt-0.5 tabular-nums">
                  0{idx + 1}.
                </span>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <Info className="h-4 w-4 text-slate-400" />
            <span>{t.resultCard.limitationsHeader}</span>
          </h4>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-400">
            {report.limitations.map((lim, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <span
                  className="mt-1.5 h-1 w-1 rounded-full bg-slate-500 shrink-0"
                  aria-hidden="true"
                />
                <span>{lim}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
