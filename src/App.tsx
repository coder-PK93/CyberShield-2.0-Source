import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  FileClock,
  Home,
  LayoutDashboard,
  Link2,
  MailWarning,
  Menu,
  PhoneForwarded,
  QrCode,
  Shield,
  Smartphone,
  UserCircle2,
  X,
} from 'lucide-react';
import {
  AnalysisReport,
  AppPage,
  DemoUser,
  QuizModuleResult,
} from '@/src/types/security';
import {
  computeDashboardStats,
  DemoAuthService,
  LearningProgressService,
  ReportRepository,
} from '@/src/services/storageService';
import { HomePage } from '@/src/components/HomePage';
import { DashboardPage } from '@/src/components/DashboardPage';
import { UrlAnalyzerView } from '@/src/components/analyzers/UrlAnalyzerView';
import { QrScannerView } from '@/src/components/analyzers/QrScannerView';
import { PhishingAnalyzerView } from '@/src/components/analyzers/PhishingAnalyzerView';
import { AppAwarenessView } from '@/src/components/analyzers/AppAwarenessView';
import { LearningCenterView } from '@/src/components/LearningCenterView';
import { ReportHistoryView } from '@/src/components/ReportHistoryView';
import { CybercrimeReportingView } from '@/src/components/CybercrimeReportingView';
import { AccountAuthView } from '@/src/components/AccountAuthView';
import { LanguageSelector } from '@/src/components/LanguageSelector';
import { useLanguage } from '@/src/i18n/LanguageContext';

interface NavSection {
  heading: string;
  items: Array<{
    page: AppPage;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }>;
}

export default function App() {
  const { t } = useLanguage();
  const [activePage, setActivePage] = useState<AppPage>('home');

  const navSections = useMemo<NavSection[]>(
    () => [
      {
        heading: t.nav.sections.overview,
        items: [
          { page: 'home', label: t.nav.items.home, Icon: Home },
          { page: 'dashboard', label: t.nav.items.dashboard, Icon: LayoutDashboard },
        ],
      },
      {
        heading: t.nav.sections.analyzers,
        items: [
          { page: 'url-analyzer', label: t.nav.items.urlAnalyzer, Icon: Link2 },
          { page: 'qr-scanner', label: t.nav.items.qrScanner, Icon: QrCode },
          { page: 'phishing-analyzer', label: t.nav.items.phishingAnalyzer, Icon: MailWarning },
          { page: 'app-awareness', label: t.nav.items.appAwareness, Icon: Smartphone },
        ],
      },
      {
        heading: t.nav.sections.action,
        items: [
          { page: 'learning-center', label: t.nav.items.learningCenter, Icon: BookOpen },
          { page: 'report-history', label: t.nav.items.reportHistory, Icon: FileClock },
          { page: 'reporting', label: t.nav.items.reporting, Icon: PhoneForwarded },
          { page: 'account', label: t.nav.items.account, Icon: UserCircle2 },
        ],
      },
    ],
    [t]
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [currentUser, setCurrentUser] = useState<DemoUser | null>(() =>
    DemoAuthService.getSessionUser()
  );
  const activeUserId = currentUser?.id || 'guest';

  const [reports, setReports] = useState<AnalysisReport[]>(() =>
    ReportRepository.getAll(activeUserId)
  );
  const [selectedHistoryReport, setSelectedHistoryReport] = useState<AnalysisReport | null>(null);
  const [quizProgress, setQuizProgress] = useState<Record<string, QuizModuleResult>>(() =>
    LearningProgressService.getAllResults(activeUserId)
  );
  const [storageWarning, setStorageWarning] = useState<string | null>(null);

  useEffect(() => {
    setReports(ReportRepository.getAll(activeUserId));
    setQuizProgress(LearningProgressService.getAllResults(activeUserId));
    setSelectedHistoryReport(null);
    setStorageWarning(null);
  }, [activeUserId]);

  const dashboardStats = useMemo(
    () => computeDashboardStats(reports, quizProgress),
    [reports, quizProgress]
  );

  const navigateTo = (page: AppPage) => {
    setActivePage(page);
    if (page !== 'report-history') {
      setSelectedHistoryReport(null);
    }
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReportGenerated = (report: AnalysisReport) => {
    const { reports: updated, storageError } = ReportRepository.save(report, activeUserId);
    setReports(updated);
    setStorageWarning(storageError || null);
  };

  const handleDeleteReport = (id: string) => {
    const { reports: updated, storageError } = ReportRepository.deleteById(id, activeUserId);
    setReports(updated);
    setStorageWarning(storageError || null);
  };

  const handleClearAllReports = () => {
    const { reports: updated, storageError } = ReportRepository.clearAll(activeUserId);
    setReports(updated);
    setStorageWarning(storageError || null);
  };

  const handleRestoreSamples = () => {
    const { reports: updated, storageError } =
      ReportRepository.restoreEducationalSamples(activeUserId);
    setReports(updated);
    setStorageWarning(storageError || null);
  };

  const handleInspectReportFromDashboard = (report: AnalysisReport) => {
    setSelectedHistoryReport(report);
    setActivePage('report-history');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveQuizResult = (result: QuizModuleResult) => {
    const { progress: updated, storageError } = LearningProgressService.saveModuleResult(
      result,
      activeUserId
    );
    setQuizProgress(updated);
    setStorageWarning(storageError || null);
  };

  const handleResetQuizProgress = () => {
    const updated = LearningProgressService.resetProgress(activeUserId);
    setQuizProgress(updated);
    setStorageWarning(null);
  };

  return (
    <div className="min-h-screen bg-[#060913] text-slate-100 flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Responsive Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[264px] bg-[#080d1b] border-r border-slate-800/80 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 shrink-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 border-b border-slate-800/80 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className="flex items-center gap-2.5 text-left cursor-pointer whitespace-nowrap"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-sm">
              <Shield className="h-5 w-5" />
            </div>
            <span className="font-display text-lg font-bold tracking-tight text-slate-50">
              {t.common.brandName}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label={t.common.closeMenu}
            className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6" aria-label="Main navigation">
          {navSections.map((section) => (
            <div key={section.heading} className="space-y-1.5">
              <div className="px-3 text-xs font-semibold text-slate-500">
                {section.heading}
              </div>
              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.Icon;
                  const isActive = activePage === item.page;
                  return (
                    <button
                      key={item.page}
                      type="button"
                      onClick={() => navigateTo(item.page)}
                      className={`w-full flex items-center justify-between gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        isActive
                          ? 'bg-cyan-500/12 text-cyan-200 border border-cyan-500/30'
                          : 'text-slate-300 border border-transparent hover:bg-slate-900 hover:text-slate-50'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`h-4 w-4 shrink-0 ${
                            isActive ? 'text-cyan-300' : 'text-slate-400'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.page === 'report-history' && reports.length > 0 && (
                        <span className="font-mono text-xs text-slate-400 tabular-nums">
                          {reports.length}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800/80 space-y-2.5">
          <LanguageSelector />
          <button
            type="button"
            onClick={() => navigateTo('reporting')}
            className="w-full rounded-lg border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 text-left hover:bg-rose-500/15 transition-colors cursor-pointer"
          >
            <div className="text-xs font-semibold text-rose-200">{t.nav.helplineTitle}</div>
            <div className="text-[11px] text-rose-300/80 mt-0.5">{t.nav.helplineDomain}</div>
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar (3-zone contract) */}
        <header className="sticky top-0 z-30 h-16 bg-[#060913]/90 backdrop-blur-md border-b border-slate-800/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Mobile trigger + Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label={t.common.openMenu}
              className="lg:hidden rounded-lg border border-slate-800 bg-slate-900 p-2 text-slate-200 hover:border-cyan-400/50 cursor-pointer shrink-0"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0 whitespace-nowrap">
              <span className="hidden sm:inline text-slate-400">{t.common.brandName}</span>
              <span className="hidden sm:inline text-slate-600" aria-hidden="true">/</span>
              <span className="font-medium text-slate-100 truncate">
                {t.nav.pageTitles[activePage]}
              </span>
            </div>
          </div>

          {/* Zone 2: Concise Top Nav Links */}
          <nav className="hidden xl:flex items-center gap-6 text-sm font-medium text-slate-400">
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className={`hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activePage === 'home' ? 'text-cyan-300' : ''
              }`}
            >
              {t.nav.top.home}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('dashboard')}
              className={`hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activePage === 'dashboard' ? 'text-cyan-300' : ''
              }`}
            >
              {t.nav.top.dashboard}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('learning-center')}
              className={`hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activePage === 'learning-center' ? 'text-cyan-300' : ''
              }`}
            >
              {t.nav.top.learning}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('report-history')}
              className={`hover:text-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activePage === 'report-history' ? 'text-cyan-300' : ''
              }`}
            >
              {t.nav.top.history}
            </button>
          </nav>

          {/* Zone 3: Language Switcher + Account Action */}
          <div className="flex items-center gap-2 shrink-0">
            <LanguageSelector compact />
            <button
              type="button"
              onClick={() => navigateTo('account')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 sm:px-3.5 py-2 text-xs font-medium text-slate-100 hover:border-cyan-400/50 hover:text-cyan-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <UserCircle2 className="h-4 w-4 text-cyan-400" />
              <span className="hidden sm:inline">
                {currentUser ? currentUser.fullName.split(' ')[0] : t.common.demoLogin}
              </span>
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {storageWarning && (
            <div
              role="alert"
              className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <AlertTriangle className="h-4 w-4 text-amber-300 shrink-0" />
                <span>{storageWarning}</span>
              </div>
              <button
                type="button"
                onClick={() => setStorageWarning(null)}
                aria-label={t.common.dismissNotice}
                className="rounded-lg p-1 text-amber-300 hover:bg-amber-500/20 cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {activePage === 'home' && (
            <HomePage onNavigate={navigateTo} totalReportsCount={reports.length} />
          )}

          {activePage === 'dashboard' && (
            <DashboardPage
              stats={dashboardStats}
              reports={reports}
              onNavigate={navigateTo}
              onSelectReport={handleInspectReportFromDashboard}
            />
          )}

          {activePage === 'url-analyzer' && (
            <UrlAnalyzerView
              onReportGenerated={handleReportGenerated}
              onNavigate={navigateTo}
            />
          )}

          {activePage === 'qr-scanner' && (
            <QrScannerView
              onReportGenerated={handleReportGenerated}
              onNavigate={navigateTo}
            />
          )}

          {activePage === 'phishing-analyzer' && (
            <PhishingAnalyzerView
              onReportGenerated={handleReportGenerated}
              onNavigate={navigateTo}
            />
          )}

          {activePage === 'app-awareness' && (
            <AppAwarenessView
              onReportGenerated={handleReportGenerated}
              onNavigate={navigateTo}
            />
          )}

          {activePage === 'learning-center' && (
            <LearningCenterView
              quizProgress={quizProgress}
              onSaveQuizResult={handleSaveQuizResult}
              onResetQuizProgress={handleResetQuizProgress}
            />
          )}

          {activePage === 'report-history' && (
            <ReportHistoryView
              reports={reports}
              selectedReport={selectedHistoryReport}
              onSelectReport={setSelectedHistoryReport}
              onDeleteReport={handleDeleteReport}
              onClearAll={handleClearAllReports}
              onRestoreSamples={handleRestoreSamples}
              onNavigate={navigateTo}
            />
          )}

          {activePage === 'reporting' && <CybercrimeReportingView />}

          {activePage === 'account' && (
            <AccountAuthView
              currentUser={currentUser}
              stats={dashboardStats}
              onAuthChange={setCurrentUser}
              onNavigate={navigateTo}
            />
          )}
        </main>

        {/* Quiet Educational Footer */}
        <footer className="border-t border-slate-800/80 bg-[#060913] px-4 sm:px-6 lg:px-8 py-6">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
            <p>{t.common.footerTagline}</p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigateTo('reporting')}
                className="hover:text-cyan-300 transition-colors cursor-pointer"
              >
                {t.common.emergencyHelplineFooter}
              </button>
              <a
                href="https://cybercrime.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-cyan-300 transition-colors"
              >
                cybercrime.gov.in
              </a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
