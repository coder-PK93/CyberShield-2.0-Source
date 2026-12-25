import React from 'react';
import { Globe } from 'lucide-react';
import { useLanguage } from '@/src/i18n/LanguageContext';
import { LanguageCode, SUPPORTED_LANGUAGES } from '@/src/i18n/types';

export function LanguageSelector({ compact = false }: { compact?: boolean }) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <label
      className={`relative inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-2 text-xs font-medium text-slate-100 hover:border-cyan-400/50 transition-colors cursor-pointer shrink-0 ${
        compact ? '' : 'w-full justify-between'
      }`}
    >
      <span className="inline-flex items-center gap-1.5 min-w-0">
        <Globe className="h-3.5 w-3.5 text-cyan-400 shrink-0 pointer-events-none" aria-hidden="true" />
        <span className={compact ? 'sr-only' : 'text-slate-300 text-xs whitespace-nowrap'}>
          {t.common.languageLabel}
        </span>
      </span>
      <select
        aria-label={t.common.languageLabel}
        value={language}
        onChange={(e) => setLanguage(e.target.value as LanguageCode)}
        className={`bg-transparent text-slate-100 text-xs font-medium focus:outline-none cursor-pointer pr-1 ${
          compact ? 'max-w-[116px]' : 'text-right'
        }`}
      >
        {SUPPORTED_LANGUAGES.map((opt) => (
          <option key={opt.code} value={opt.code} className="bg-slate-950 text-slate-100">
            {opt.nativeLabel}
          </option>
        ))}
      </select>
    </label>
  );
}
