import {
  AnalysisReport,
  DemoUser,
  QuizModuleResult,
  SecurityDashboardStats,
} from '@/src/types/security';
import { LEARNING_MODULES } from '@/src/data/learningModules';
import {
  computeRiskHistoryStats,
  normalizeReport,
  sanitizeReportForStorage,
} from '@/src/engine/riskAssessmentEngine';

const MAX_STORED_REPORTS = 100;

function getReportsKey(userId: string): string {
  return `cybershield_reports_v2_${userId}`;
}

function getSeededKey(userId: string): string {
  return `cybershield_seeded_v2_${userId}`;
}

function getQuizKey(userId: string): string {
  return `cybershield_quiz_progress_v2_${userId}`;
}

/**
 * Sample educational reports pre-seeded on first launch so the Smart Dashboard
 * and Report History demonstrate realistic populated states cleanly labeled as educational samples.
 */
const EDUCATIONAL_SAMPLE_REPORTS: AnalysisReport[] = [
  {
    id: 'sample-url-01',
    createdAt: new Date(Date.now() - 1000 * 60 * 140).toISOString(),
    category: 'url',
    categoryLabel: 'URL Scanner',
    title: 'URL Check: sbi-kyc-verify.xyz',
    sanitizedPreview: 'http://sbi-kyc-verify.xyz/login?redirect=http://track-panel.click',
    totalScore: 100,
    riskPercentage: 100,
    maxPossibleScore: 100,
    riskLevel: 'HIGH',
    analysisStatus: 'complete',
    analysisType: 'heuristic',
    statusLabel: 'Potentially Dangerous',
    scoreCalculationExplanation: 'URL-01 (+20%) + URL-08 (+45%) + URL-09 (+20%) + URL-10 (+15%) = 100% total heuristic risk score.',
    riskBasisLabel: 'HIGH — 4 strong suspicious indicator(s) detected',
    isEducationalSample: true,
    indicators: [
      {
        id: 's1',
        ruleCode: 'URL-01',
        ruleName: 'Unencrypted HTTP Protocol',
        category: 'Transport Security',
        severityWeight: 20,
        severity: 'MEDIUM',
        matchedValue: 'http://',
        explanation: 'Uses unencrypted HTTP instead of HTTPS.',
        recommendation: 'Never enter banking credentials on HTTP pages.',
      },
      {
        id: 's2',
        ruleCode: 'URL-08',
        ruleName: 'Potential Brand Impersonation / Typosquatting (State Bank of India (SBI))',
        category: 'Brand Spoofing',
        severityWeight: 45,
        severity: 'HIGH',
        matchedValue: 'sbi-kyc-verify.xyz (Official: sbi.co.in)',
        explanation: 'References SBI outside its official domain sbi.co.in.',
        recommendation: 'Use only verified official banking URLs.',
      },
      {
        id: 's3',
        ruleCode: 'URL-09',
        ruleName: 'Open Redirection Query Indicator',
        category: 'Redirection Risk',
        severityWeight: 20,
        severity: 'MEDIUM',
        matchedValue: 'redirect=http://track-panel.click',
        explanation: 'Contains an external redirect query parameter.',
        recommendation: 'Do not follow links carrying external redirect parameters.',
      },
      {
        id: 's4',
        ruleCode: 'URL-10',
        ruleName: 'High-Abuse Top-Level Domain',
        category: 'Domain Reputation Pattern',
        severityWeight: 15,
        severity: 'MEDIUM',
        matchedValue: '.xyz',
        explanation: 'Uses a disposable TLD often seen in phishing kits.',
        recommendation: 'Verify the institution domain independently.',
      },
    ],
    reasonsSummary: [
      'Unencrypted HTTP link impersonating SBI on a .xyz domain with external redirect parameter.',
    ],
    recommendations: [
      'Do not open the link, install files, or share personal information, OTPs, or PINs. Report suspicious content on 1930 or cybercrime.gov.in.',
      'Do not open this URL. Access SBI exclusively via sbi.co.in or the official YONO app.',
    ],
    limitations: [
      'Educational sample report demonstrating heuristic lexical URL inspection without opening external links.',
    ],
  },
  {
    id: 'sample-qr-03',
    createdAt: new Date(Date.now() - 1000 * 60 * 50).toISOString(),
    category: 'qr',
    categoryLabel: 'QR Code Scanner',
    title: 'QR Scan: marketplace_refund_qr.png',
    sanitizedPreview: 'upi://pay?pa=[REDACTED-UPI]&pn=BuyerRefund&am=4500',
    extractedDestination: 'upi://pay?pa=[REDACTED-UPI]&pn=BuyerRefund&am=4500',
    totalScore: 50,
    riskPercentage: 50,
    maxPossibleScore: 100,
    riskLevel: 'MEDIUM',
    analysisStatus: 'complete',
    analysisType: 'heuristic',
    statusLabel: 'Proceed with Caution',
    scoreCalculationExplanation: 'QR-01 (+25%) + QR-02 (+25%) = 50% total heuristic risk score.',
    riskBasisLabel: 'MEDIUM — 2 suspicious indicator(s) detected; proceed with caution',
    isEducationalSample: true,
    indicators: [
      {
        id: 'qr-s1',
        ruleCode: 'QR-01',
        ruleName: 'UPI Payment Initiation URI Detected',
        category: 'Financial QR',
        severityWeight: 25,
        severity: 'MEDIUM',
        matchedValue: 'Payee: BuyerRefund ([REDACTED-UPI]) · Preset Amount: ₹4500',
        explanation: 'Scanning a UPI QR triggers an outgoing payment, never an incoming credit.',
        recommendation: 'Never enter your UPI PIN when expecting to receive money.',
      },
      {
        id: 'qr-s2',
        ruleCode: 'QR-02',
        ruleName: 'Pre-filled Outgoing Payment Amount',
        category: 'Financial QR',
        severityWeight: 25,
        severity: 'MEDIUM',
        matchedValue: 'Amount ₹4500',
        explanation: 'Pre-fills a ₹4,500 outgoing debit if authorized.',
        recommendation: 'Reject the QR code immediately.',
      },
    ],
    reasonsSummary: [
      'QR code encodes a UPI payment URI with a pre-filled outgoing amount of ₹4,500.',
    ],
    recommendations: [
      'Avoid clicking suspicious links and verify the sender through an official website, app, or known phone number.',
      'Never scan a QR code or enter a UPI PIN to receive refunds or marketplace payments.',
    ],
    limitations: [
      'Educational sample report illustrating heuristic local browser QR payload inspection.',
    ],
  },
  {
    id: 'sample-msg-04',
    createdAt: new Date(Date.now() - 1000 * 60 * 22).toISOString(),
    category: 'phishing_msg',
    categoryLabel: 'SMS / Message Detector',
    title: 'SMS Message Inspection',
    sanitizedPreview: 'India Post: Your parcel could not be delivered due to incomplete address. Update address and pay ₹25 redelivery fee at https://bit.ly/indpost-track',
    totalScore: 57,
    riskPercentage: 57,
    maxPossibleScore: 100,
    riskLevel: 'MEDIUM',
    analysisStatus: 'complete',
    analysisType: 'heuristic',
    statusLabel: 'Proceed with Caution',
    scoreCalculationExplanation: 'MSG-05 (+25%) + URL-03 (+32%) = 57% total heuristic risk score.',
    riskBasisLabel: 'MEDIUM — 2 suspicious indicator(s) detected; proceed with caution',
    isEducationalSample: true,
    indicators: [
      {
        id: 'msg-s1',
        ruleCode: 'MSG-05',
        ruleName: 'Fake Delivery, India Post, or Customs Reschedule Notice',
        category: 'Delivery Smishing',
        severityWeight: 25,
        severity: 'HIGH',
        matchedValue: 'India Post / incomplete address',
        explanation: 'Courier smishing lures users to fake payment forms with small fee requests.',
        recommendation: 'Track parcels strictly on official indiapost.gov.in.',
      },
      {
        id: 'msg-s2',
        ruleCode: 'URL-03',
        ruleName: 'Obfuscated URL Shortener Service',
        category: 'Destination Concealment',
        severityWeight: 32,
        severity: 'MEDIUM',
        matchedValue: 'bit.ly',
        explanation: 'Shortened link conceals the actual target domain.',
        recommendation: 'Do not click shortened links in unexpected delivery SMS.',
      },
    ],
    reasonsSummary: [
      'Impersonates India Post with an address-update fee lure and masks the URL via bit.ly.',
    ],
    recommendations: [
      'Avoid clicking suspicious links and verify the sender through an official website, app, or known phone number.',
      'Verify consignment numbers directly on indiapost.gov.in.',
    ],
    limitations: [
      'Educational sample report based on heuristic text rule evaluation.',
    ],
  },
  {
    id: 'sample-url-05',
    createdAt: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
    category: 'url',
    categoryLabel: 'URL Scanner',
    title: 'URL Check: cybercrime.gov.in',
    sanitizedPreview: 'https://cybercrime.gov.in/',
    totalScore: 0,
    riskPercentage: 0,
    maxPossibleScore: 100,
    riskLevel: 'LOW',
    analysisStatus: 'complete',
    analysisType: 'heuristic',
    statusLabel: 'No Major Indicators Detected',
    scoreCalculationExplanation: '0 matched indicators = 0% heuristic risk score. Absence of matches does not verify safety.',
    riskBasisLabel: 'LOW (0%) — No suspicious indicators detected (verification still required)',
    isEducationalSample: true,
    indicators: [],
    reasonsSummary: [
      'No structural phishing indicators matched local heuristic rules.',
      'Absence of heuristic indicators does NOT confirm the website is safe or verified by threat intelligence.',
    ],
    recommendations: [
      'No major warning signs detected. Still verify the source independently before sharing sensitive details or clicking links.',
    ],
    limitations: [
      'Educational sample report demonstrating that 0% heuristic score still requires independent verification.',
    ],
  },
];

function safeSetItem(key: string, value: string): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(key, value);
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Browser storage is full or disabled. Clear older reports to free space.',
    };
  }
}

// Remove any legacy insecure auth storage keys from previous versions
function purgeLegacyAuthStorage(): void {
  try {
    localStorage.removeItem('cybershield_demo_accounts_v2');
    localStorage.removeItem('cybershield_demo_session_v2');
  } catch {
    // Ignore storage access errors
  }
}
purgeLegacyAuthStorage();

export const ReportRepository = {
  ensureSeeded(userId = 'guest'): void {
    try {
      const seededKey = getSeededKey(userId);
      const reportsKey = getReportsKey(userId);
      const alreadySeeded = localStorage.getItem(seededKey);
      const existing = localStorage.getItem(reportsKey);
      if (!alreadySeeded && !existing) {
        localStorage.setItem(reportsKey, JSON.stringify(EDUCATIONAL_SAMPLE_REPORTS));
        localStorage.setItem(seededKey, 'true');
      }
    } catch {
      // Ignore storage quota/access errors gracefully
    }
  },

  getAll(userId = 'guest'): AnalysisReport[] {
    this.ensureSeeded(userId);
    try {
      const raw = localStorage.getItem(getReportsKey(userId));
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      const validCategories = new Set(['url', 'qr', 'phishing_msg', 'app_risk']);
      return parsed
        .filter((item) => item && validCategories.has(item.category))
        .map((item) => normalizeReport(item as AnalysisReport));
    } catch {
      return [];
    }
  },

  save(report: AnalysisReport, userId = 'guest'): { reports: AnalysisReport[]; storageError?: string } {
    const current = this.getAll(userId);
    const sanitizedForDisk = sanitizeReportForStorage(report);
    const updated = [sanitizedForDisk, ...current.filter((r) => r.id !== report.id)].slice(
      0,
      MAX_STORED_REPORTS
    );
    const writeRes = safeSetItem(getReportsKey(userId), JSON.stringify(updated));
    return {
      reports: updated,
      storageError: writeRes.error,
    };
  },

  deleteById(id: string, userId = 'guest'): { reports: AnalysisReport[]; storageError?: string } {
    const current = this.getAll(userId);
    const updated = current.filter((r) => r.id !== id);
    const writeRes = safeSetItem(getReportsKey(userId), JSON.stringify(updated));
    safeSetItem(getSeededKey(userId), 'true');
    return {
      reports: updated,
      storageError: writeRes.error,
    };
  },

  clearAll(userId = 'guest'): { reports: AnalysisReport[]; storageError?: string } {
    const writeRes = safeSetItem(getReportsKey(userId), JSON.stringify([]));
    safeSetItem(getSeededKey(userId), 'true');
    return {
      reports: [],
      storageError: writeRes.error,
    };
  },

  restoreEducationalSamples(userId = 'guest'): { reports: AnalysisReport[]; storageError?: string } {
    const writeRes = safeSetItem(getReportsKey(userId), JSON.stringify(EDUCATIONAL_SAMPLE_REPORTS));
    safeSetItem(getSeededKey(userId), 'true');
    return {
      reports: EDUCATIONAL_SAMPLE_REPORTS,
      storageError: writeRes.error,
    };
  },
};

export const LearningProgressService = {
  getAllResults(userId = 'guest'): Record<string, QuizModuleResult> {
    try {
      const raw = localStorage.getItem(getQuizKey(userId));
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return {};
      const validIds = new Set(LEARNING_MODULES.map((m) => m.id));
      const filtered: Record<string, QuizModuleResult> = {};
      for (const [id, result] of Object.entries(parsed as Record<string, QuizModuleResult>)) {
        if (validIds.has(id)) {
          filtered[id] = result;
        }
      }
      return filtered;
    } catch {
      return {};
    }
  },

  saveModuleResult(
    result: QuizModuleResult,
    userId = 'guest'
  ): { progress: Record<string, QuizModuleResult>; storageError?: string } {
    const current = this.getAllResults(userId);
    const updated = {
      ...current,
      [result.moduleId]: result,
    };
    const writeRes = safeSetItem(getQuizKey(userId), JSON.stringify(updated));
    return {
      progress: updated,
      storageError: writeRes.error,
    };
  },

  resetProgress(userId = 'guest'): Record<string, QuizModuleResult> {
    try {
      localStorage.removeItem(getQuizKey(userId));
    } catch {
      // Ignore storage error
    }
    return {};
  },
};

export function computeDashboardStats(
  reports: AnalysisReport[],
  quizProgress: Record<string, QuizModuleResult>
): SecurityDashboardStats {
  const historyStats = computeRiskHistoryStats(reports);

  const validModuleIds = new Set(LEARNING_MODULES.map((m) => m.id));
  const completedEntries = Object.entries(quizProgress)
    .filter(([moduleId]) => validModuleIds.has(moduleId))
    .map(([, result]) => result);
  const totalQuestionsAnswered = completedEntries.reduce((acc, q) => acc + q.totalQuestions, 0);
  const totalCorrect = completedEntries.reduce((acc, q) => acc + q.score, 0);
  const awarenessScorePercent =
    totalQuestionsAnswered > 0 ? Math.round((totalCorrect / totalQuestionsAnswered) * 100) : 0;

  return {
    ...historyStats,
    highAndCriticalCount: historyStats.highCount,
    awarenessScorePercent,
    completedModulesCount: completedEntries.length,
    totalModulesCount: LEARNING_MODULES.length,
  };
}

// --- Server-Backed Auth with In-Memory Bearer Token & PBKDF2 Offline Fallback ---
// Session tokens and credentials are NEVER stored in localStorage/sessionStorage.

let inMemoryBearerToken: string | null = null;
let inMemoryUser: DemoUser | null = null;

interface OfflineAccountRecord {
  user: DemoUser;
  salt: Uint8Array;
  derivedBits: string;
}
const offlineMemoryAccounts = new Map<string, OfflineAccountRecord>();
const offlineFailedAttempts = new Map<string, { count: number; lockedUntil: number }>();

async function pbkdf2Hex(password: string, salt: Uint8Array): Promise<string> {
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new Error('Secure Web Crypto API is required for password hashing.');
  }
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations: 100_000,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );
  return Array.from(new Uint8Array(bits))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export const DemoAuthService = {
  getSessionUser(): DemoUser | null {
    return inMemoryUser;
  },

  getBearerToken(): string | null {
    return inMemoryBearerToken;
  },

  async register(params: {
    fullName: string;
    email: string;
    password: string;
  }): Promise<{ ok: true; user: DemoUser } | { ok: false; error: string }> {
    const emailNorm = params.email.trim().toLowerCase();
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: params.fullName.trim(),
          email: emailNorm,
          password: params.password,
        }),
      });
      const data = (await res.json()) as { user?: DemoUser; token?: string; error?: string };
      if (!res.ok || !data.user || !data.token) {
        return { ok: false, error: data.error || 'Registration failed.' };
      }
      inMemoryBearerToken = data.token;
      inMemoryUser = data.user;
      return { ok: true, user: data.user };
    } catch {
      // Offline/static fallback: PBKDF2 in-memory only (no localStorage credentials)
      if (offlineMemoryAccounts.has(emailNorm)) {
        return { ok: false, error: 'An account with this email already exists in this session.' };
      }
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const derivedBits = await pbkdf2Hex(params.password, salt);
      const user: DemoUser = {
        id: `usr_${crypto.randomUUID()}`,
        fullName: params.fullName.trim(),
        email: emailNorm,
        role: 'Student',
        createdAt: new Date().toISOString(),
        isDemoAccount: true,
      };
      offlineMemoryAccounts.set(emailNorm, { user, salt, derivedBits });
      inMemoryUser = user;
      inMemoryBearerToken = null;
      return { ok: true, user };
    }
  },

  async login(
    email: string,
    password: string
  ): Promise<{ ok: true; user: DemoUser } | { ok: false; error: string }> {
    const emailNorm = email.trim().toLowerCase();
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailNorm, password }),
      });
      const data = (await res.json()) as { user?: DemoUser; token?: string; error?: string };
      if (!res.ok || !data.user || !data.token) {
        return { ok: false, error: data.error || 'Sign in failed.' };
      }
      inMemoryBearerToken = data.token;
      inMemoryUser = data.user;
      return { ok: true, user: data.user };
    } catch {
      // Offline/static fallback with PBKDF2 + 30s lockout after 5 failed attempts
      const lock = offlineFailedAttempts.get(emailNorm);
      if (lock && lock.lockedUntil > Date.now()) {
        const waitSec = Math.ceil((lock.lockedUntil - Date.now()) / 1000);
        return { ok: false, error: `Too many failed attempts. Wait ${waitSec}s before retrying.` };
      }
      const record = offlineMemoryAccounts.get(emailNorm);
      if (!record) {
        const prev = lock?.count || 0;
        const next = prev + 1;
        offlineFailedAttempts.set(emailNorm, {
          count: next,
          lockedUntil: next >= 5 ? Date.now() + 30_000 : 0,
        });
        return { ok: false, error: 'Invalid email or password.' };
      }
      const candidateBits = await pbkdf2Hex(password, record.salt);
      if (candidateBits !== record.derivedBits) {
        const prev = lock?.count || 0;
        const next = prev + 1;
        offlineFailedAttempts.set(emailNorm, {
          count: next,
          lockedUntil: next >= 5 ? Date.now() + 30_000 : 0,
        });
        return { ok: false, error: 'Invalid email or password.' };
      }
      offlineFailedAttempts.delete(emailNorm);
      inMemoryUser = record.user;
      inMemoryBearerToken = null;
      return { ok: true, user: record.user };
    }
  },

  async loginWithDemoPreset(): Promise<DemoUser> {
    try {
      const res = await fetch('/api/auth/demo', { method: 'POST' });
      if (res.ok) {
        const data = (await res.json()) as { user: DemoUser; token: string };
        inMemoryBearerToken = data.token;
        inMemoryUser = data.user;
        return data.user;
      }
    } catch {
      // Fall back cleanly if offline
    }
    const demoUser: DemoUser = {
      id: 'demo_student_presenter',
      fullName: 'Aarav Sharma (Demo Presenter)',
      email: 'presenter@cybershield.edu.demo',
      role: 'Student',
      createdAt: new Date().toISOString(),
      isDemoAccount: true,
    };
    inMemoryUser = demoUser;
    inMemoryBearerToken = null;
    return demoUser;
  },

  logout(): void {
    inMemoryBearerToken = null;
    inMemoryUser = null;
  },
};
