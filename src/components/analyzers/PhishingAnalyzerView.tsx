import React, { useState } from 'react';
import { Loader2, MailWarning, Shield } from 'lucide-react';
import { analyzePhishingMessage } from '@/src/engine/riskAssessmentEngine';
import { AnalysisReport, AppPage, PhishingMessageInput } from '@/src/types/security';
import { RiskResultCard } from '@/src/components/RiskResultCard';
import { useLanguage } from '@/src/i18n/LanguageContext';

interface PhishingAnalyzerViewProps {
  onReportGenerated: (report: AnalysisReport) => void;
  onNavigate: (page: AppPage) => void;
}

const PHISHING_SAMPLES: Array<{
  key: 'bankKyc' | 'parcelDelivery' | 'lotteryJob';
  channel: PhishingMessageInput['channel'];
  senderInfo: string;
  messageText: string;
}> = [
  {
    key: 'bankKyc',
    channel: 'sms',
    senderInfo: '+91-98110-12345',
    messageText:
      'Dear Customer, your SBI bank account will be suspended within 24 hours due to pending PAN KYC update. Verify password and enter OTP immediately at http://sbi-kyc-update.xyz/login',
  },
  {
    key: 'parcelDelivery',
    channel: 'email',
    senderInfo: 'indiapost-dispatch@gmail.com',
    messageText:
      'India Post Notification: Your parcel delivery failed due to incomplete address. Pay ₹25 redelivery fee within 24 hours at https://bit.ly/parcel-reschedule-now to avoid warehouse return.',
  },
  {
    key: 'lotteryJob',
    channel: 'messaging',
    senderInfo: 'HR Recruitment Desk',
    messageText:
      'Congratulations! You have won a bonus reward and pre-approved work from home part-time job to earn daily ₹5,000. Claim your reward at https://rb.gy/claim-task-bonus',
  },
];

export function PhishingAnalyzerView({ onReportGenerated, onNavigate }: PhishingAnalyzerViewProps) {
  const { t } = useLanguage();
  const [channel, setChannel] = useState<PhishingMessageInput['channel']>('sms');
  const [senderInfo, setSenderInfo] = useState('');
  const [messageText, setMessageText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisReport | null>(null);

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) {
      setError(t.phishingAnalyzer.errorEmpty);
      return;
    }
    if (messageText.length > 5000) {
      setError(t.phishingAnalyzer.errorTooLong);
      return;
    }

    setError(null);
    setIsAnalyzing(true);
    setTimeout(() => {
      const report = analyzePhishingMessage({
        channel,
        senderInfo: senderInfo.trim() || undefined,
        messageText: messageText.trim(),
      });
      setResult(report);
      onReportGenerated(report);
      setIsAnalyzing(false);
    }, 320);
  };

  const applySample = (s: (typeof PHISHING_SAMPLES)[number]) => {
    setChannel(s.channel);
    setSenderInfo(s.senderInfo);
    setMessageText(s.messageText);
    setError(null);
  };

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs text-cyan-300 font-medium">
          <MailWarning className="h-4 w-4" />
          <span>{t.phishingAnalyzer.badge}</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-50">{t.phishingAnalyzer.title}</h1>
        <p className="text-sm text-slate-400 max-w-3xl leading-relaxed">
          {t.phishingAnalyzer.subtitle}
        </p>
      </div>

      <form onSubmit={handleAnalyze} className="cyber-panel rounded-xl p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="space-y-2">
            <span className="block text-sm font-medium text-slate-200">{t.phishingAnalyzer.channelLabel}</span>
            <div className="inline-flex rounded-lg bg-[#070b17] border border-slate-800 p-1 gap-1">
              {(['sms', 'email', 'messaging'] as const).map((ch) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => setChannel(ch)}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    channel === ch
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {t.phishingAnalyzer.channels[ch]}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="sender-info" className="block text-sm font-medium text-slate-200">
              {t.phishingAnalyzer.senderLabel}
            </label>
            <input
              id="sender-info"
              type="text"
              maxLength={160}
              value={senderInfo}
              onChange={(e) => setSenderInfo(e.target.value)}
              placeholder={t.phishingAnalyzer.senderPlaceholder}
              className="w-full rounded-lg border border-slate-700 bg-[#070b17] px-4 py-2.5 font-mono text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label htmlFor="phish-msg-text" className="block text-sm font-medium text-slate-200">
            {t.phishingAnalyzer.bodyLabel}
          </label>
          <textarea
            id="phish-msg-text"
            rows={5}
            maxLength={5000}
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            placeholder={t.phishingAnalyzer.bodyPlaceholder}
            className="w-full rounded-lg border border-slate-700 bg-[#070b17] px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
          />
          {error && <p className="text-xs text-rose-400">{error}</p>}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400 mr-1">{t.phishingAnalyzer.samplesLabel}</span>
            {PHISHING_SAMPLES.map((s) => (
              <button
                key={s.key}
                type="button"
                onClick={() => applySample(s)}
                className="rounded-md border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-cyan-400/50 hover:text-cyan-200 transition-colors cursor-pointer"
              >
                {t.phishingAnalyzer.samples[s.key]}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={isAnalyzing}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-2.5 text-sm font-semibold text-white hover:from-blue-500 hover:to-cyan-400 disabled:opacity-60 transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isAnalyzing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Shield className="h-4 w-4" />}
            <span>{isAnalyzing ? t.phishingAnalyzer.analyzingBtn : t.phishingAnalyzer.analyzeBtn}</span>
          </button>
        </div>
      </form>

      {!isAnalyzing && result && (
        <RiskResultCard
          report={result}
          onReset={() => {
            setResult(null);
            setSenderInfo('');
            setMessageText('');
          }}
          onNavigateReporting={() => onNavigate('reporting')}
        />
      )}
    </div>
  );
}
