import React, { useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { LEARNING_MODULES } from '@/src/data/learningModules';
import { LearningModule, QuizModuleResult } from '@/src/types/security';
import { useLanguage } from '@/src/i18n/LanguageContext';
import { formatTemplate } from '@/src/i18n/types';

interface LearningCenterViewProps {
  quizProgress: Record<string, QuizModuleResult>;
  onSaveQuizResult: (result: QuizModuleResult) => void;
  onResetQuizProgress: () => void;
}

export function LearningCenterView({
  quizProgress,
  onSaveQuizResult,
  onResetQuizProgress,
}: LearningCenterViewProps) {
  const { t } = useLanguage();
  const [selectedModuleId, setSelectedModuleId] = useState<string>(LEARNING_MODULES[0].id);
  const [activeTab, setActiveTab] = useState<'lesson' | 'quiz'>('lesson');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [submittedThisAttempt, setSubmittedThisAttempt] = useState(false);
  const [bannerImgError, setBannerImgError] = useState(false);

  const activeModule: LearningModule =
    LEARNING_MODULES.find((m) => m.id === selectedModuleId) || LEARNING_MODULES[0];

  const completedCount = Object.keys(quizProgress).length;
  const totalQuestionsAnswered = Object.values(quizProgress).reduce(
    (sum, item) => sum + item.totalQuestions,
    0
  );
  const totalCorrect = Object.values(quizProgress).reduce((sum, item) => sum + item.score, 0);
  const overallScorePct =
    totalQuestionsAnswered > 0 ? Math.round((totalCorrect / totalQuestionsAnswered) * 100) : 0;

  const savedResultForModule = quizProgress[activeModule.id];

  const handleSelectModule = (modId: string) => {
    setSelectedModuleId(modId);
    setActiveTab('lesson');
    setSelectedAnswers(quizProgress[modId]?.selectedAnswers || {});
    setSubmittedThisAttempt(Boolean(quizProgress[modId]));
  };

  const handleOptionSelect = (questionId: string, optionIndex: number) => {
    if (submittedThisAttempt) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  };

  const handleSubmitQuiz = () => {
    let correct = 0;
    for (const q of activeModule.quiz) {
      if (selectedAnswers[q.id] === q.correctIndex) {
        correct++;
      }
    }
    setSubmittedThisAttempt(true);
    onSaveQuizResult({
      moduleId: activeModule.id,
      score: correct,
      totalQuestions: activeModule.quiz.length,
      completedAt: new Date().toISOString(),
      selectedAnswers,
    });
  };

  const handleRetakeQuiz = () => {
    setSelectedAnswers({});
    setSubmittedThisAttempt(false);
  };

  const allQuestionsAnswered = activeModule.quiz.every(
    (q) => selectedAnswers[q.id] !== undefined
  );

  return (
    <div className="space-y-8">
      {/* Banner Header */}
      <section className="cyber-glass rounded-2xl p-6 sm:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-3">
            <div className="flex items-center gap-2 text-xs text-cyan-300 font-medium">
              <BookOpen className="h-4 w-4" />
              <span>{t.learningCenter.badge}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-50">
              {t.learningCenter.title}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
              {t.learningCenter.subtitle}
            </p>
            <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-slate-300 font-mono tabular-nums">
              <span>
                {t.learningCenter.completedLabel}{' '}
                <strong className="text-cyan-300">
                  {completedCount} / {LEARNING_MODULES.length}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {t.learningCenter.awarenessScoreLabel}{' '}
                <strong className="text-violet-300">
                  {completedCount > 0 ? `${overallScorePct}%` : t.learningCenter.notYetScored}
                </strong>
              </span>
              {completedCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onResetQuizProgress();
                    setSelectedAnswers({});
                    setSubmittedThisAttempt(false);
                  }}
                  className="inline-flex items-center gap-1 text-slate-400 hover:text-rose-300 transition-colors font-sans cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>{t.learningCenter.resetProgress}</span>
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="h-40 w-full rounded-xl overflow-hidden border border-slate-800 bg-[#070b17]">
              {!bannerImgError ? (
                <img
                  src="/src/assets/images/threat_awareness_visual_1795680188622.jpg"
                  alt={t.learningCenter.bannerAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setBannerImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full flex flex-col items-center justify-center p-4 bg-gradient-to-br from-slate-900 to-violet-950/40 text-center">
                  <Award className="h-10 w-10 text-cyan-400 mb-2" />
                  <span className="text-xs font-medium text-slate-200">
                    {t.learningCenter.bannerFallback}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Two-Column Curriculum + Active Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Module Selector */}
        <aside className="lg:col-span-4 cyber-panel rounded-xl p-4 space-y-2">
          <div className="px-2 pb-2 border-b border-slate-800/80">
            <h2 className="text-sm font-semibold text-slate-100">
              {t.learningCenter.curriculumHeading}
            </h2>
          </div>
          <div className="space-y-1.5">
            {LEARNING_MODULES.map((mod, idx) => {
              const isSelected = mod.id === activeModule.id;
              const modResult = quizProgress[mod.id];
              const modTitle = t.learningCenter.moduleMeta[mod.id]?.title || mod.title;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => handleSelectModule(mod.id)}
                  className={`w-full rounded-lg p-3 text-left transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-cyan-500/12 border border-cyan-400/40 text-slate-50'
                      : 'border border-transparent hover:bg-slate-900/80 text-slate-300'
                  }`}
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-xs text-slate-400 font-mono tabular-nums">
                      {t.learningCenter.modulePrefix} 0{idx + 1}
                    </div>
                    <div className="text-sm font-medium truncate">{modTitle}</div>
                  </div>
                  <div className="shrink-0 flex items-center gap-2">
                    {modResult ? (
                      <span className="font-mono text-xs text-cyan-300 tabular-nums">
                        {modResult.score}/{modResult.totalQuestions}
                      </span>
                    ) : (
                      <ChevronRight className="h-4 w-4 text-slate-500" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Module Content / Quiz */}
        <div className="lg:col-span-8 cyber-panel rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
            <div className="space-y-1">
              <span className="text-xs text-cyan-300 font-medium">
                {t.learningCenter.moduleMeta[activeModule.id]?.threatLevelContext ||
                  activeModule.threatLevelContext}
              </span>
              <h2 className="text-2xl font-bold text-slate-50">
                {t.learningCenter.moduleMeta[activeModule.id]?.title || activeModule.title}
              </h2>
            </div>

            <div className="inline-flex rounded-lg bg-[#070b17] border border-slate-800 p-1 gap-1 shrink-0 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setActiveTab('lesson')}
                className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'lesson'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t.learningCenter.studyGuideTab}
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('quiz')}
                className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === 'quiz'
                    ? 'bg-violet-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {formatTemplate(t.learningCenter.moduleQuizTab, {
                  count: activeModule.quiz.length,
                })}
              </button>
            </div>
          </div>

          {activeTab === 'lesson' ? (
            <div className="space-y-7">
              <div className="space-y-2">
                <h3 className="text-base font-semibold text-slate-100">
                  {t.learningCenter.overviewHeading}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">{activeModule.explanation}</p>
              </div>

              {/* Realistic Example */}
              <div className="rounded-xl bg-[#070b17] border border-slate-800 p-5 space-y-3">
                <div className="text-xs font-semibold text-amber-300">
                  {formatTemplate(t.learningCenter.realisticExampleLabel, {
                    title: activeModule.realisticExample.scenarioTitle,
                  })}
                </div>
                <p className="font-mono text-xs sm:text-sm text-slate-200 bg-slate-950/90 border border-slate-800 rounded-lg p-3.5 leading-relaxed">
                  {activeModule.realisticExample.sampleContent}
                </p>
                <div className="space-y-1.5 pt-1">
                  <div className="text-xs font-semibold text-slate-300">
                    {t.learningCenter.whyDangerousLabel}
                  </div>
                  <ul className="space-y-1 text-xs text-slate-400">
                    {activeModule.realisticExample.redFlags.map((flag, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-rose-400 shrink-0" />
                        <span>{flag}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Warning Signs & Prevention */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-rose-300">
                    {t.learningCenter.warningSignsHeading}
                  </h3>
                  <ul className="space-y-2 text-sm text-slate-300">
                    {activeModule.warningSigns.map((sign, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-rose-400 shrink-0" />
                        <span>{sign}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-cyan-300">
                    {t.learningCenter.preventionTipsHeading}
                  </h3>
                  <ul className="space-y-2 text-sm text-slate-300">
                    {activeModule.preventionTips.map((tip, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <ShieldCheck className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Post-incident response */}
              <div className="border-t border-slate-800/80 pt-5 space-y-3">
                <h3 className="text-sm font-semibold text-slate-100">
                  {t.learningCenter.postIncidentHeading}
                </h3>
                <ol className="space-y-2 text-sm text-slate-300">
                  {activeModule.postIncidentSteps.map((step, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="font-mono text-xs text-cyan-400 mt-0.5 tabular-nums">
                        0{i + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveTab('quiz')}
                  className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-violet-500 transition-colors cursor-pointer"
                >
                  <span>{t.learningCenter.takeQuizBtn}</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {submittedThisAttempt && savedResultForModule && (
                <div className="rounded-xl border border-cyan-500/35 bg-cyan-950/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="text-sm font-semibold text-cyan-200">
                      {formatTemplate(t.learningCenter.quizResultRecorded, {
                        score: savedResultForModule.score,
                        total: savedResultForModule.totalQuestions,
                        pct: Math.round(
                          (savedResultForModule.score / savedResultForModule.totalQuestions) * 100
                        ),
                      })}
                    </div>
                    <p className="text-xs text-slate-300">
                      {t.learningCenter.quizDashboardUpdated}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRetakeQuiz}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/50 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>{t.learningCenter.retakeQuizBtn}</span>
                  </button>
                </div>
              )}

              <div className="space-y-6">
                {activeModule.quiz.map((q, qIdx) => {
                  const chosen = selectedAnswers[q.id];
                  return (
                    <div
                      key={q.id}
                      className="rounded-xl bg-[#070b17] border border-slate-800 p-5 space-y-3"
                    >
                      <p className="text-sm font-semibold text-slate-100">
                        <span className="font-mono text-cyan-400 mr-2 tabular-nums">
                          Q{qIdx + 1}.
                        </span>
                        {q.question}
                      </p>

                      <div className="space-y-2">
                        {q.options.map((opt, optIdx) => {
                          const isChosen = chosen === optIdx;
                          const isCorrect = q.correctIndex === optIdx;

                          let btnStyle =
                            'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700';
                          if (submittedThisAttempt) {
                            if (isCorrect) {
                              btnStyle =
                                'border-cyan-400/60 bg-cyan-500/15 text-cyan-100';
                            } else if (isChosen && !isCorrect) {
                              btnStyle =
                                'border-rose-500/60 bg-rose-500/15 text-rose-200';
                            }
                          } else if (isChosen) {
                            btnStyle = 'border-blue-500 bg-blue-600/20 text-blue-100';
                          }

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              disabled={submittedThisAttempt}
                              onClick={() => handleOptionSelect(q.id, optIdx)}
                              className={`w-full rounded-lg border px-4 py-2.5 text-left text-xs sm:text-sm transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${btnStyle}`}
                            >
                              <span>{opt}</span>
                              {submittedThisAttempt && isCorrect && (
                                <CheckCircle2 className="h-4 w-4 text-cyan-300 shrink-0" />
                              )}
                              {submittedThisAttempt && isChosen && !isCorrect && (
                                <XCircle className="h-4 w-4 text-rose-400 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {submittedThisAttempt && (
                        <p className="text-xs text-slate-300 pt-1 border-t border-slate-800/80">
                          <span className="font-semibold text-cyan-300">
                            {t.learningCenter.explanationLabel}
                          </span>{' '}
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('lesson')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-cyan-300 cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>{t.learningCenter.backToGuideBtn}</span>
                </button>

                {!submittedThisAttempt && (
                  <button
                    type="button"
                    disabled={!allQuestionsAnswered}
                    onClick={handleSubmitQuiz}
                    className="rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-2.5 text-xs font-semibold text-white hover:from-blue-500 hover:to-violet-500 disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
                  >
                    {t.learningCenter.submitQuizBtn}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
