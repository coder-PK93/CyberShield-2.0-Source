import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, HelpCircle, Info } from 'lucide-react';
import { AnalysisReport, RiskLevel } from '@/src/types/security';
import { useLanguage } from '@/src/i18n/LanguageContext';

export const RISK_STYLES: Record<
  RiskLevel,
  {
    text: string;
    border: string;
    bg: string;
    stroke: string;
    bar: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  LOW: {
    text: 'text-emerald-300',
    border: 'border-emerald-500/35',
    bg: 'bg-emerald-500/10',
    stroke: '#10b981',
    bar: 'bg-emerald-500',
    Icon: CheckCircle2,
  },
  MEDIUM: {
    text: 'text-amber-300',
    border: 'border-amber-500/35',
    bg: 'bg-amber-500/10',
    stroke: '#f59e0b',
    bar: 'bg-amber-500',
    Icon: Info,
  },
  HIGH: {
    text: 'text-rose-300',
    border: 'border-rose-500/45',
    bg: 'bg-rose-500/12',
    stroke: '#ef4444',
    bar: 'bg-rose-500',
    Icon: AlertTriangle,
  },
  UNDETERMINED: {
    text: 'text-slate-300',
    border: 'border-slate-600/45',
    bg: 'bg-slate-800/60',
    stroke: '#64748b',
    bar: 'bg-slate-500',
    Icon: HelpCircle,
  },
};

export function RiskSeverityTag({
  level,
  compact = false,
  percentage,
}: {
  level: RiskLevel;
  compact?: boolean;
  percentage?: number | null;
}) {
  const { t } = useLanguage();
  const style = RISK_STYLES[level] || RISK_STYLES.UNDETERMINED;
  const Icon = style.Icon;
  const showPct = percentage !== undefined;
  const label = compact ? (level === 'UNDETERMINED' ? 'N/A' : level) : t.risk[level];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-xs font-semibold tracking-tight whitespace-nowrap shrink-0 ${style.bg} ${style.border} ${style.text}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" />
      <span>{label}</span>
      {showPct && (
        <span className="opacity-90 tabular-nums">
          {percentage === null ? '—' : `${Math.round(percentage)}%`}
        </span>
      )}
    </span>
  );
}

export function RiskMeterGauge({
  score,
  riskLevel,
  statusLabel,
}: {
  score: number | null;
  riskLevel: RiskLevel;
  statusLabel?: string;
}) {
  const { t } = useLanguage();
  const isUndetermined = score === null || Number.isNaN(score) || riskLevel === 'UNDETERMINED';
  const targetPct = isUndetermined ? 0 : Math.max(0, Math.min(100, Math.round(score)));
  const [animatedPct, setAnimatedPct] = useState(0);

  useEffect(() => {
    setAnimatedPct(0);
    if (isUndetermined) return;
    const raf = requestAnimationFrame(() => {
      setAnimatedPct(targetPct);
    });
    return () => cancelAnimationFrame(raf);
  }, [targetPct, isUndetermined]);

  const effectiveLevel: RiskLevel = isUndetermined ? 'UNDETERMINED' : riskLevel;
  const style = RISK_STYLES[effectiveLevel];
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animatedPct / 100) * circumference;

  const displayStatus = statusLabel || t.risk.statuses[effectiveLevel];

  return (
    <div className="flex flex-col items-center justify-center space-y-5 py-1">
      {/* Circular Animated Percentage Progress Indicator */}
      <div className="relative h-44 w-44 flex items-center justify-center">
        <svg
          viewBox="0 0 160 160"
          className="h-full w-full -rotate-90"
          role="img"
          aria-label={
            isUndetermined
              ? t.risk.unableToDetermine
              : `${t.risk.riskScoreLabel}: ${targetPct}%, ${t.risk[effectiveLevel]}`
          }
        >
          {/* Background track */}
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke="#1e293b"
            strokeWidth="13"
          />
          {/* Subtle inner guide ring */}
          <circle
            cx="80"
            cy="80"
            r={radius - 11}
            fill="none"
            stroke="#0f172a"
            strokeWidth="1"
          />
          {/* Active animated arc */}
          {isUndetermined ? (
            <circle
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke={style.stroke}
              strokeWidth="10"
              strokeDasharray="6 8"
              strokeLinecap="round"
            />
          ) : (
            <circle
              cx="80"
              cy="80"
              r={radius}
              fill="none"
              stroke={style.stroke}
              strokeWidth="13"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              style={{
                transition: 'stroke-dashoffset 700ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            />
          )}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
          {isUndetermined ? (
            <>
              <span className="font-mono text-3xl font-bold text-slate-300">—</span>
              <span className="mt-1 text-[11px] font-medium text-slate-400 leading-tight">
                {t.risk.statuses.UNDETERMINED}
              </span>
            </>
          ) : (
            <>
              <span className={`font-mono text-4xl font-bold tracking-tight tabular-nums ${style.text}`}>
                {targetPct}
                <span className="text-lg font-medium">%</span>
              </span>
              <span className="mt-0.5 text-[11px] font-medium text-slate-400">
                {t.risk.ruleWeightTotal}
              </span>
            </>
          )}
        </div>
      </div>

      {/* Dynamic Horizontal Progress Bar */}
      <div className="w-full space-y-2">
        <div className="h-3 w-full rounded-full bg-slate-800/90 overflow-hidden border border-slate-700/60 relative">
          {!isUndetermined && (
            <div
              className={`h-full rounded-full ${style.bar}`}
              style={{
                width: `${animatedPct}%`,
                transition: 'width 700ms cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            />
          )}
          {/* Threshold dividers at 30% and 60% */}
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-[30%] w-px bg-slate-950/80"
          />
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-[60%] w-px bg-slate-950/80"
          />
        </div>
        <div className="grid grid-cols-3 gap-1.5 text-center font-mono text-[10px] sm:text-[11px] text-slate-400 tabular-nums">
          <div className="border-t-2 border-emerald-500/70 pt-1 text-emerald-300/90">
            {t.risk.shortLow}
          </div>
          <div className="border-t-2 border-amber-500/70 pt-1 text-amber-300/90">
            {t.risk.shortMed}
          </div>
          <div className="border-t-2 border-rose-500/70 pt-1 text-rose-300/90">
            {t.risk.shortHigh}
          </div>
        </div>
      </div>

      {/* Structured Risk Summary Readout */}
      <div className={`w-full rounded-lg border p-3.5 space-y-1.5 text-xs ${style.bg} ${style.border}`}>
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-400">{t.risk.riskScoreLabel}:</span>
          <span className={`font-mono font-semibold tabular-nums ${style.text}`}>
            {isUndetermined ? t.risk.unableToDetermine : `${targetPct}%`}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-400">{t.risk.threatLevelLabel}:</span>
          <span className={`font-mono font-semibold ${style.text}`}>{t.risk[effectiveLevel]}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-400">{t.risk.statusLabel}:</span>
          <span className="font-medium text-slate-100 text-right">{displayStatus}</span>
        </div>
      </div>
    </div>
  );
}

export function RiskDistributionChart({
  distribution,
}: {
  distribution: Record<RiskLevel, number>;
}) {
  const { t } = useLanguage();
  const baseLevels: RiskLevel[] = ['HIGH', 'MEDIUM', 'LOW'];
  const levels: RiskLevel[] =
    (distribution.UNDETERMINED || 0) > 0 ? [...baseLevels, 'UNDETERMINED'] : baseLevels;
  const total = levels.reduce((acc, lvl) => acc + (distribution[lvl] || 0), 0);

  if (total === 0) {
    return (
      <div className="py-10 text-center text-sm text-slate-400">
        {t.risk.emptyDistribution}
      </div>
    );
  }

  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  let offsetAccum = 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
      <div className="sm:col-span-5 flex justify-center">
        <div className="relative w-40 h-40 flex items-center justify-center">
          <svg
            viewBox="0 0 148 148"
            className="w-full h-full -rotate-90"
            aria-label="Risk distribution donut chart"
          >
            <circle cx="74" cy="74" r={radius} fill="none" stroke="#1e293b" strokeWidth="16" />
            {levels.map((lvl) => {
              const count = distribution[lvl] || 0;
              if (count === 0) return null;
              const segLen = (count / total) * circumference;
              const dashOffset = -offsetAccum;
              offsetAccum += segLen;
              return (
                <circle
                  key={lvl}
                  cx="74"
                  cy="74"
                  r={radius}
                  fill="none"
                  stroke={RISK_STYLES[lvl].stroke}
                  strokeWidth="16"
                  strokeDasharray={`${segLen} ${circumference - segLen}`}
                  strokeDashoffset={dashOffset}
                />
              );
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-2xl font-semibold text-slate-100 tabular-nums">
              {total}
            </span>
            <span className="text-xs text-slate-400">{t.risk.totalReports}</span>
          </div>
        </div>
      </div>

      <div className="sm:col-span-7 space-y-3">
        {levels.map((lvl) => {
          const count = distribution[lvl] || 0;
          const pct = Math.round((count / total) * 100);
          const style = RISK_STYLES[lvl];
          const Icon = style.Icon;
          return (
            <div key={lvl} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className={`inline-flex items-center gap-1.5 font-medium ${style.text}`}>
                  <Icon className="h-3.5 w-3.5" />
                  <span>{t.risk[lvl]}</span>
                </span>
                <span className="font-mono text-slate-300 tabular-nums">
                  {count} <span className="text-slate-500">({pct}%)</span>
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full bg-slate-800/90 overflow-hidden">
                <div
                  className={`h-full rounded-full ${style.bar}`}
                  style={{
                    width: `${pct}%`,
                    transition: 'width 400ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const SHORT_CATEGORY_LABEL: Record<AnalysisReport['category'], string> = {
  url: 'URL',
  qr: 'QR',
  phishing_msg: 'MSG',
  app_risk: 'APP',
};

export function RecentRiskTrendChart({
  reports,
  onSelectReport,
}: {
  reports: AnalysisReport[];
  onSelectReport?: (report: AnalysisReport) => void;
}) {
  const { t } = useLanguage();
  const recent = reports.slice(0, 8).reverse();

  if (recent.length === 0) {
    return (
      <div className="py-10 text-center text-sm text-slate-400">
        {t.risk.noScoredScans}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="relative h-44 flex items-end gap-2 sm:gap-3 pt-6 pb-1 px-1 border-b border-slate-800/90">
        {/* Horizontal guide lines at 30%, 60%, 100% */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-[30%] border-t border-dashed border-emerald-500/20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-[60%] border-t border-dashed border-amber-500/20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-6 border-t border-dashed border-rose-500/20"
        />

        {recent.map((rep) => {
          const isUndetermined = rep.riskPercentage === null || rep.riskLevel === 'UNDETERMINED';
          const pct = isUndetermined ? 0 : Math.max(0, Math.min(100, Math.round(rep.riskPercentage!)));
          const style = RISK_STYLES[isUndetermined ? 'UNDETERMINED' : rep.riskLevel];
          const heightPct = isUndetermined ? 14 : Math.max(8, pct);

          return (
            <button
              key={rep.id}
              type="button"
              onClick={() => onSelectReport?.(rep)}
              title={`${rep.title} — ${isUndetermined ? t.risk.unableToDetermine : `${pct}%`}`}
              className="group relative flex-1 h-full flex flex-col justify-end items-center gap-1 min-w-0 cursor-pointer focus:outline-none"
            >
              <span className={`font-mono text-[10px] sm:text-[11px] font-semibold tabular-nums ${style.text}`}>
                {isUndetermined ? '—' : `${pct}%`}
              </span>
              <div
                className={`w-full max-w-[40px] rounded-t-md transition-all duration-300 group-hover:brightness-115 ${
                  isUndetermined
                    ? 'border border-dashed border-slate-500 bg-slate-800/60'
                    : style.bar
                }`}
                style={{ height: `${heightPct}%` }}
              />
            </button>
          );
        })}
      </div>

      {/* X-axis labels */}
      <div className="flex items-center gap-2 sm:gap-3 px-1">
        {recent.map((rep) => (
          <div key={rep.id} className="flex-1 text-center min-w-0">
            <div className="font-mono text-[10px] font-medium text-slate-300 truncate">
              {SHORT_CATEGORY_LABEL[rep.category]}
            </div>
            <div className="font-mono text-[9px] text-slate-500 tabular-nums truncate">
              {new Date(rep.createdAt).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RiskClassificationScale({
  activeLevel,
  compact = false,
}: {
  activeLevel?: RiskLevel;
  compact?: boolean;
}) {
  const { t } = useLanguage();
  const tiers: Array<{
    level: 'LOW' | 'MEDIUM' | 'HIGH';
    range: string;
    label: string;
    desc: string;
  }> = [
    {
      level: 'LOW',
      range: '0–30%',
      label: t.risk.LOW,
      desc: t.risk.scaleDesc.LOW,
    },
    {
      level: 'MEDIUM',
      range: '31–60%',
      label: t.risk.MEDIUM,
      desc: t.risk.scaleDesc.MEDIUM,
    },
    {
      level: 'HIGH',
      range: '61–100%',
      label: t.risk.HIGH,
      desc: t.risk.scaleDesc.HIGH,
    },
  ];

  return (
    <section aria-label={t.risk.scaleHeading} className="space-y-3">
      {!compact && (
        <h2 className="text-sm font-semibold text-slate-200 tracking-tight">
          {t.risk.scaleHeading}
        </h2>
      )}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {tiers.map((tier) => {
          const style = RISK_STYLES[tier.level];
          const Icon = style.Icon;
          const isActive = activeLevel === tier.level;
          const hasActive =
            activeLevel === 'LOW' || activeLevel === 'MEDIUM' || activeLevel === 'HIGH';

          return (
            <div
              key={tier.level}
              className={`rounded-xl border p-4 space-y-1.5 transition-colors ${
                isActive
                  ? `${style.bg} ${style.border}`
                  : hasActive
                    ? 'border-slate-800/70 bg-[#070b17]/60 opacity-75'
                    : 'border-slate-800/80 bg-[#070b17]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${style.text}`}>
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tier.label}</span>
                </span>
                <span className={`font-mono text-xs font-semibold tabular-nums ${style.text}`}>
                  {tier.range}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{tier.desc}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
