import type {
  AnalysisCategory,
  AnalysisReport,
  AppAwarenessInput,
  PhishingMessageInput,
  QrAnalysisInput,
  RiskLevel,
  RuleIndicator,
  UrlAnalysisInput,
} from '../types/security.ts';

const CATEGORY_LABELS: Record<AnalysisCategory, string> = {
  url: 'URL Scanner',
  qr: 'QR Code Scanner',
  phishing_msg: 'SMS / Message Detector',
  app_risk: 'Malicious App Awareness',
};

const KNOWN_SHORTENERS = [
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'ow.ly',
  'is.gd',
  'buff.ly',
  'rebrand.ly',
  'cutt.ly',
  'rb.gy',
  'shorturl.at',
  'tiny.cc',
  'clck.ru',
  's.id',
  't.ly',
  'bitly.com',
];

const HIGH_RISK_TLDS = [
  'xyz',
  'top',
  'click',
  'tk',
  'ml',
  'ga',
  'cf',
  'gq',
  'zip',
  'mov',
  'work',
  'loan',
  'buzz',
  'icu',
  'monster',
  'shop',
  'info',
];

const PROTECTED_BRANDS: Array<{ name: string; officialDomains: string[]; tokens: string[] }> = [
  { name: 'State Bank of India (SBI)', officialDomains: ['sbi.co.in', 'onlinesbi.sbi', 'onlinesbi.com'], tokens: ['sbi', 'onlinesbi', 'yonosbi'] },
  { name: 'HDFC Bank', officialDomains: ['hdfcbank.com'], tokens: ['hdfc', 'hdfcbank'] },
  { name: 'ICICI Bank', officialDomains: ['icicibank.com'], tokens: ['icici', 'icicibank'] },
  { name: 'Axis Bank', officialDomains: ['axisbank.com'], tokens: ['axisbank'] },
  { name: 'Paytm', officialDomains: ['paytm.com'], tokens: ['paytm'] },
  { name: 'PhonePe', officialDomains: ['phonepe.com'], tokens: ['phonepe'] },
  { name: 'Google Pay / Google', officialDomains: ['google.com', 'pay.google.com'], tokens: ['google', 'gpay', 'googlepay'] },
  { name: 'PayPal', officialDomains: ['paypal.com'], tokens: ['paypal'] },
  { name: 'Amazon', officialDomains: ['amazon.in', 'amazon.com'], tokens: ['amazon', 'amzn'] },
  { name: 'Flipkart', officialDomains: ['flipkart.com'], tokens: ['flipkart'] },
  { name: 'Microsoft', officialDomains: ['microsoft.com', 'live.com', 'office.com'], tokens: ['microsoft', 'office365', 'outlook'] },
  { name: 'Apple', officialDomains: ['apple.com', 'icloud.com'], tokens: ['apple', 'icloud'] },
  { name: 'WhatsApp', officialDomains: ['whatsapp.com'], tokens: ['whatsapp'] },
  { name: 'UIDAI / Aadhaar', officialDomains: ['uidai.gov.in'], tokens: ['uidai', 'aadhaar', 'aadhar'] },
  { name: 'Income Tax India', officialDomains: ['incometax.gov.in'], tokens: ['incometax', 'efiling'] },
  { name: 'India Post', officialDomains: ['indiapost.gov.in'], tokens: ['indiapost'] },
  { name: 'EPFO', officialDomains: ['epfindia.gov.in'], tokens: ['epfindia', 'epfo'] },
];

const REDIRECT_QUERY_KEYS = [
  'redirect',
  'redirect_uri',
  'redirect_url',
  'next',
  'url',
  'dest',
  'destination',
  'return',
  'returnto',
  'return_url',
  'goto',
  'target',
  'continue',
  'u',
];

const SUSPICIOUS_URL_KEYWORDS = [
  'login',
  'signin',
  'verify',
  'verification',
  'kyc',
  'update',
  'suspend',
  'suspended',
  'unlock',
  'secure',
  'security',
  'refund',
  'reward',
  'claim',
  'bonus',
  'urgent',
  'billing',
  'wallet',
  'webscr',
  'confirm',
  'apk',
];

export const INPUT_LIMITS = {
  URL: 2048,
  HOSTNAME: 253,
  DNS_LABEL: 63,
  SHORT_FIELD: 160,
  LONG_TEXT: 5000,
  MAX_HIGHLIGHT_TOKENS: 20,
} as const;

export function clampInput(value: string, maxLen: number): string {
  if (!value) return '';
  return value.length > maxLen ? value.slice(0, maxLen) : value;
}

/**
 * Redacts potential sensitive personal data (OTPs, bank/card/Aadhaar numbers,
 * PANs, phone numbers, email addresses, UPI VPAs, and passwords)
 * before storing educational report previews in localStorage.
 */
export function sanitizeTextForStorage(input: string, maxLength = 220): string {
  if (!input) return '';
  let redacted = input
    .replace(/(password|passcode|pin|otp|cvv|mpin|secret|token)\s*[:=\-]?\s*[^\s,;]{3,32}/gi, '$1: [REDACTED]')
    .replace(/\b(?:otp|code|pin)\s*(?:is|:|=|-)?\s*\d{4,8}\b/gi, '[REDACTED-CODE]')
    .replace(/\b\d{12,19}\b/g, '[REDACTED-ID/CARD]')
    .replace(/\b\d{4}[\s-]\d{4}[\s-]\d{4}(?:[\s-]\d{4})?\b/g, '[REDACTED-NUMBER]')
    .replace(/\b[A-Z]{5}\d{4}[A-Z]\b/g, '[REDACTED-PAN]')
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[REDACTED-EMAIL]')
    .replace(/\b[a-zA-Z0-9._-]{2,}@(?:okaxis|okicici|oksbi|okhdfcbank|ybl|ibl|axl|paytm|upi|apl|waicici|fbl)\b/gi, '[REDACTED-UPI]')
    .replace(/(?:\+?\d{1,3}[\s-]?)?\b[6-9]\d{4}[\s-]?\d{5}\b/g, '[REDACTED-PHONE]')
    .replace(/\+\d{1,3}[\s-]?\d{6,14}\b/g, '[REDACTED-PHONE]');

  redacted = redacted.trim().replace(/\s+/g, ' ');
  if (redacted.length > maxLength) {
    return `${redacted.slice(0, maxLength - 3)}...`;
  }
  return redacted;
}

export function sanitizeReportForStorage(report: AnalysisReport): AnalysisReport {
  return {
    ...report,
    title: sanitizeTextForStorage(report.title, 100),
    sanitizedPreview: sanitizeTextForStorage(report.sanitizedPreview, 200),
    extractedDestination: report.extractedDestination
      ? sanitizeTextForStorage(report.extractedDestination, 220)
      : undefined,
    highlightedTokens: report.highlightedTokens
      ? report.highlightedTokens
          .slice(0, INPUT_LIMITS.MAX_HIGHLIGHT_TOKENS)
          .map((t) => sanitizeTextForStorage(t, 80))
      : undefined,
    indicators: report.indicators.map((ind) => ({
      ...ind,
      matchedValue: ind.matchedValue ? sanitizeTextForStorage(ind.matchedValue, 120) : undefined,
    })),
  };
}

/**
 * Classifies a 0–100% heuristic risk score into the three-tier scale:
 * - LOW: 0–30%
 * - MEDIUM: 31–60%
 * - HIGH: 61–100%
 * Returns UNDETERMINED when score is null (incomplete analysis).
 */
export function computeRiskLevel(totalScore: number | null, _indicators?: RuleIndicator[]): RiskLevel {
  if (totalScore === null || Number.isNaN(totalScore)) {
    return 'UNDETERMINED';
  }
  const pct = Math.max(0, Math.min(100, Math.round(totalScore)));
  if (pct >= 61) return 'HIGH';
  if (pct >= 31) return 'MEDIUM';
  return 'LOW';
}

export function getRiskStatusLabel(riskLevel: RiskLevel): string {
  switch (riskLevel) {
    case 'HIGH':
      return 'Potentially Dangerous';
    case 'MEDIUM':
      return 'Proceed with Caution';
    case 'LOW':
      return 'No Major Indicators Detected';
    case 'UNDETERMINED':
    default:
      return 'Unable to Determine Risk';
  }
}

export function getRiskBasisLabel(riskLevel: RiskLevel, indicatorCount: number): string {
  if (riskLevel === 'UNDETERMINED') {
    return 'Unable to determine risk — analysis input was incomplete or unreadable';
  }
  if (indicatorCount === 0) {
    return 'LOW (0%) — No suspicious indicators detected (verification still required)';
  }
  switch (riskLevel) {
    case 'HIGH':
      return `HIGH — ${indicatorCount} strong suspicious indicator(s) detected`;
    case 'MEDIUM':
      return `MEDIUM — ${indicatorCount} suspicious indicator(s) detected; proceed with caution`;
    case 'LOW':
    default:
      return `LOW — ${indicatorCount} minor indicator(s) detected`;
  }
}

export function buildScoreCalculation(
  indicators: RuleIndicator[],
  finalPercentage: number | null
): string {
  if (finalPercentage === null) {
    return 'Calculation skipped: input was incomplete or unreadable, so no heuristic risk percentage was assigned.';
  }
  if (indicators.length === 0) {
    return '0 matched indicators = 0% heuristic risk score. Absence of matches does not verify safety.';
  }
  const rawSum = indicators.reduce((sum, ind) => sum + ind.severityWeight, 0);
  const terms = indicators.map((ind) => `${ind.ruleCode} (+${ind.severityWeight}%)`).join(' + ');
  if (rawSum > 100) {
    return `${terms} = ${rawSum}%, capped at 100% maximum risk score.`;
  }
  return `${terms} = ${finalPercentage}% total heuristic risk score.`;
}

export function getTierRecommendations(
  riskLevel: RiskLevel,
  indicators: RuleIndicator[]
): string[] {
  const tierDefault: Record<RiskLevel, string> = {
    LOW: 'No major warning signs detected. Still verify the source independently before sharing sensitive details or clicking links.',
    MEDIUM:
      'Avoid clicking suspicious links and verify the sender through an official website, app, or known phone number.',
    HIGH: 'Do not open the link, install files, or share personal information, OTPs, or PINs. Report suspicious content on 1930 or cybercrime.gov.in.',
    UNDETERMINED:
      'Unable to determine risk from this input. Provide the complete URL, message text, or a clear QR image, and verify the source manually before interacting.',
  };

  const merged = [
    tierDefault[riskLevel],
    ...indicators.map((i) => i.recommendation),
  ];
  return Array.from(new Set(merged));
}

export function normalizeLegacyRiskLevel(level: string | undefined, score: number | null): RiskLevel {
  if (level === 'UNDETERMINED') return 'UNDETERMINED';
  if (level === 'CRITICAL') return 'HIGH';
  if (level === 'HIGH' || level === 'MEDIUM' || level === 'LOW') {
    if (score !== null && Number.isFinite(score)) {
      return computeRiskLevel(score);
    }
    return level;
  }
  return computeRiskLevel(score);
}

export function normalizeReport(report: AnalysisReport): AnalysisReport {
  const isIncomplete = report.analysisStatus === 'incomplete' || report.riskLevel === 'UNDETERMINED';
  const riskPercentage = isIncomplete
    ? null
    : typeof report.riskPercentage === 'number' && Number.isFinite(report.riskPercentage)
      ? Math.max(0, Math.min(100, Math.round(report.riskPercentage)))
      : Math.max(0, Math.min(100, Math.round(report.totalScore || 0)));
  const riskLevel = isIncomplete
    ? 'UNDETERMINED'
    : normalizeLegacyRiskLevel(report.riskLevel, riskPercentage);

  return {
    ...report,
    totalScore: riskPercentage ?? 0,
    riskPercentage,
    maxPossibleScore: 100,
    riskLevel,
    analysisStatus: isIncomplete ? 'incomplete' : 'complete',
    analysisType: 'heuristic',
    statusLabel: report.statusLabel || getRiskStatusLabel(riskLevel),
    scoreCalculationExplanation:
      report.scoreCalculationExplanation ||
      buildScoreCalculation(report.indicators || [], riskPercentage),
    indicators: (report.indicators || []).map((ind) => ({
      ...ind,
      severity: normalizeLegacyRiskLevel(ind.severity, ind.severityWeight),
    })),
  };
}

export function computeRiskHistoryStats(reports: AnalysisReport[]): {
  totalAnalyses: number;
  lowCount: number;
  mediumCount: number;
  highCount: number;
  undeterminedCount: number;
  averageRiskScore: number | null;
  urlCount: number;
  qrAnalysesCount: number;
  phishingCount: number;
  appRiskCount: number;
  riskDistribution: Record<RiskLevel, number>;
} {
  const riskDistribution: Record<RiskLevel, number> = {
    LOW: 0,
    MEDIUM: 0,
    HIGH: 0,
    UNDETERMINED: 0,
  };
  let urlCount = 0;
  let qrAnalysesCount = 0;
  let phishingCount = 0;
  let appRiskCount = 0;
  let scoreSum = 0;
  let scoredCount = 0;

  for (const raw of reports) {
    const rep = normalizeReport(raw);
    riskDistribution[rep.riskLevel] = (riskDistribution[rep.riskLevel] || 0) + 1;
    if (rep.riskPercentage !== null) {
      scoreSum += rep.riskPercentage;
      scoredCount += 1;
    }
    if (rep.category === 'url') urlCount += 1;
    if (rep.category === 'qr') qrAnalysesCount += 1;
    if (rep.category === 'phishing_msg') phishingCount += 1;
    if (rep.category === 'app_risk') appRiskCount += 1;
  }

  return {
    totalAnalyses: reports.length,
    lowCount: riskDistribution.LOW,
    mediumCount: riskDistribution.MEDIUM,
    highCount: riskDistribution.HIGH,
    undeterminedCount: riskDistribution.UNDETERMINED,
    averageRiskScore: scoredCount > 0 ? Math.round(scoreSum / scoredCount) : null,
    urlCount,
    qrAnalysesCount,
    phishingCount,
    appRiskCount,
    riskDistribution,
  };
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `rep_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function normalizeLookalike(str: string): string {
  return str
    .toLowerCase()
    .replace(/0/g, 'o')
    .replace(/1/g, 'l')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/7/g, 't')
    .replace(/rn/g, 'm')
    .replace(/vv/g, 'w');
}

const DANGEROUS_SCHEME_RE = /^(javascript|data|vbscript|file):/i;

export function isPrivateOrReservedHost(host: string): boolean {
  const clean = host.toLowerCase().replace(/^\[|\]$/g, '');
  if (
    clean === 'localhost' ||
    clean.endsWith('.localhost') ||
    clean === '0.0.0.0' ||
    clean === '::1' ||
    clean === '::' ||
    clean.startsWith('fe80:') ||
    clean.startsWith('fc') ||
    clean.startsWith('fd')
  ) {
    return true;
  }
  const ipv4Match = clean.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!ipv4Match) return false;
  const a = Number(ipv4Match[1]);
  const b = Number(ipv4Match[2]);
  if (a === 127 || a === 10 || a === 0) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  return false;
}

function parseUrlSafely(rawInput: string): { parsed: URL | null; normalized: string; hadScheme: boolean } {
  const trimmed = clampInput(rawInput.trim(), INPUT_LIMITS.URL);
  if (DANGEROUS_SCHEME_RE.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      return { parsed, normalized: trimmed, hadScheme: true };
    } catch {
      return { parsed: null, normalized: trimmed, hadScheme: true };
    }
  }
  const hasScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed);
  const candidate = hasScheme ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    return { parsed, normalized: candidate, hadScheme: hasScheme };
  } catch {
    return { parsed: null, normalized: trimmed, hadScheme: hasScheme };
  }
}

export function evaluateUrlRules(rawUrl: string): {
  indicators: RuleIndicator[];
  parsedHost: string;
  normalizedUrl: string;
} {
  const indicators: RuleIndicator[] = [];
  const trimmed = clampInput(rawUrl.trim(), INPUT_LIMITS.URL);

  if (DANGEROUS_SCHEME_RE.test(trimmed)) {
    const scheme = trimmed.split(':')[0].toLowerCase();
    indicators.push({
      id: 'url_dangerous_scheme',
      ruleCode: 'URL-00S',
      ruleName: `Dangerous Non-Web URI Scheme (${scheme}:)`,
      category: 'Script / Local Execution Risk',
      severityWeight: 65,
      severity: 'HIGH',
      matchedValue: `${scheme}:`,
      explanation: `Links using "${scheme}:" can execute scripts in a browser context, embed disguised HTML payloads, or attempt local file access instead of opening a normal webpage.`,
      recommendation: 'Never open or paste javascript:, data:, vbscript:, or file: links.',
    });
    return { indicators, parsedHost: '', normalizedUrl: trimmed };
  }

  const { parsed, normalized, hadScheme } = parseUrlSafely(trimmed);

  if (!parsed || !parsed.hostname) {
    indicators.push({
      id: 'url_malformed',
      ruleCode: 'URL-00',
      ruleName: 'Malformed or Obfuscated URL Structure',
      category: 'Syntax',
      severityWeight: 30,
      severity: 'HIGH',
      matchedValue: sanitizeTextForStorage(trimmed, 80),
      explanation: 'The submitted string could not be parsed as a standard domain URL, which can indicate obfuscation or deceptive formatting.',
      recommendation: 'Do not click or copy this link into a browser address bar.',
    });
    return { indicators, parsedHost: '', normalizedUrl: trimmed };
  }

  const host = parsed.hostname.toLowerCase().slice(0, INPUT_LIMITS.HOSTNAME);
  const fullLower = normalized.toLowerCase();

  // 1. Non-HTTPS Protocol
  if (hadScheme && parsed.protocol === 'http:') {
    indicators.push({
      id: 'url_http',
      ruleCode: 'URL-01',
      ruleName: 'Unencrypted HTTP Protocol',
      category: 'Transport Security',
      severityWeight: 20,
      severity: 'MEDIUM',
      matchedValue: 'http://',
      explanation: 'The link uses HTTP instead of HTTPS, meaning traffic is not encrypted in transit and is unsafe for logins or payments.',
      recommendation: 'Never enter passwords, OTPs, or payment details on any HTTP site.',
    });
  }

  // 2. Internal / Private / Cloud Metadata SSRF Target & IP-Address Host
  const isIpv4 = /^(?:\d{1,3}\.){3}\d{1,3}$/.test(host);
  const isDecimalOrHexIp = /^(?:0x[0-9a-f]+|\d{8,11})$/i.test(host);
  const isIpv6 = host.startsWith('[') || host.includes(':');
  if (isPrivateOrReservedHost(host)) {
    indicators.push({
      id: 'url_ssrf_internal',
      ruleCode: 'URL-02S',
      ruleName: 'Internal / Loopback / Cloud-Metadata Address Target',
      category: 'Internal Network / SSRF Risk',
      severityWeight: 62,
      severity: 'HIGH',
      matchedValue: host,
      explanation: 'This address points to localhost, a private LAN range, or a cloud metadata IP (such as 169.254.169.254). Public consumer services never link to internal infrastructure.',
      recommendation: 'Block and do not open links pointing to internal network or loopback addresses.',
    });
  } else if (isIpv4 || isDecimalOrHexIp || isIpv6) {
    indicators.push({
      id: 'url_ip_host',
      ruleCode: 'URL-02',
      ruleName: 'Direct IP Address Instead of Domain Name',
      category: 'Host Anomaly',
      severityWeight: 35,
      severity: 'HIGH',
      matchedValue: host,
      explanation: 'Legitimate consumer portals and banks use verified domain names. Direct IP URLs are commonly used by disposable phishing kits.',
      recommendation: 'Avoid opening raw IP-based links unless you explicitly administer the local server.',
    });
  }

  // 3. URL Shortener
  if (KNOWN_SHORTENERS.some((shortDomain) => host === shortDomain || host.endsWith(`.${shortDomain}`))) {
    indicators.push({
      id: 'url_shortener',
      ruleCode: 'URL-03',
      ruleName: 'Obfuscated URL Shortener Service',
      category: 'Destination Concealment',
      severityWeight: 32,
      severity: 'MEDIUM',
      matchedValue: host,
      explanation: 'URL shorteners mask the final destination domain, preventing users from verifying where the link actually leads before clicking.',
      recommendation: 'Verify the destination independently through the sender’s official website instead of clicking shortened links.',
    });
  }

  // 4. Excessive Subdomains
  const hostParts = host.split('.').filter(Boolean);
  if (!isIpv4 && hostParts.length >= 4) {
    indicators.push({
      id: 'url_subdomains',
      ruleCode: 'URL-04',
      ruleName: 'Excessive Subdomain Nesting',
      category: 'Domain Spoofing',
      severityWeight: 20,
      severity: 'MEDIUM',
      matchedValue: `${hostParts.length} domain levels (${host})`,
      explanation: 'Attackers place trusted brand names as subdomains (e.g., sbi-login.verify.example.xyz) while controlling only the rightmost root domain.',
      recommendation: 'Always read the root domain immediately before the first "/" (the last two labels before the TLD).',
    });
  }

  // 5. Credential / @ injection & Suspicious Special Characters
  if (trimmed.includes('@') || parsed.username || parsed.password) {
    indicators.push({
      id: 'url_at_symbol',
      ruleCode: 'URL-05',
      ruleName: '"@" Credential Deception Pattern',
      category: 'URL Obfuscation',
      severityWeight: 35,
      severity: 'HIGH',
      matchedValue: '@ symbol in authority section',
      explanation: 'In URL syntax, everything before "@" is treated as a username and ignored for routing, tricking users into thinking they are visiting a trusted domain.',
      recommendation: 'Do not visit URLs containing "@" before the domain name.',
    });
  }

  if (host.includes('xn--') || /[^\x00-\x7F]/.test(trimmed)) {
    indicators.push({
      id: 'url_homograph',
      ruleCode: 'URL-06',
      ruleName: 'Punycode / Internationalized Homograph Characters',
      category: 'Visual Spoofing',
      severityWeight: 35,
      severity: 'HIGH',
      matchedValue: host,
      explanation: 'Non-ASCII characters or "xn--" Punycode encoding can mimic familiar Latin letters (homograph attack) to impersonate legitimate domains.',
      recommendation: 'Inspect the domain carefully and navigate using bookmarks or official search results.',
    });
  }

  const hyphenCount = (host.match(/-/g) || []).length;
  if (hyphenCount >= 3) {
    indicators.push({
      id: 'url_excessive_hyphens',
      ruleCode: 'URL-07',
      ruleName: 'Excessive Hyphens in Hostname',
      category: 'Domain Pattern',
      severityWeight: 15,
      severity: 'MEDIUM',
      matchedValue: `${hyphenCount} hyphens in ${host}`,
      explanation: 'Phishing domains frequently chain words with multiple hyphens (e.g., secure-bank-kyc-update.com) to look authoritative.',
      recommendation: 'Check whether the official organization actually uses hyphenated domains.',
    });
  }

  // 6. Misspelled Brand Names / Impersonation
  const rootLabel = hostParts.length >= 2 ? hostParts[hostParts.length - 2] : host;
  const hostAlphaTokens = host
    .replace(/[^a-z0-9]/gi, ' ')
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((t) => t.slice(0, INPUT_LIMITS.DNS_LABEL));
  const normalizedHost = normalizeLookalike(host);

  for (const brand of PROTECTED_BRANDS) {
    const isOfficial = brand.officialDomains.some((dom) => host === dom || host.endsWith(`.${dom}`));
    if (isOfficial) continue;

    // Check exact token appearance in non-official domain (e.g. sbi-kyc-update.xyz)
    const tokenInNonOfficial = brand.tokens.some((tok) => tok.length >= 3 && host.includes(tok));
    // Check lookalike / 1-2 char typo against root label or host tokens
    const typoMatch = brand.tokens.some((tok) => {
      if (tok.length < 4) return false;
      const normTok = normalizeLookalike(tok);
      if (normalizedHost.includes(normTok) && !host.includes(tok)) return true;
      return hostAlphaTokens.some((part) => {
        if (part.length < 4 || Math.abs(part.length - normTok.length) > 3) return false;
        const dist = levenshtein(normalizeLookalike(part), normTok);
        return dist > 0 && dist <= 2;
      });
    });

    if (tokenInNonOfficial || typoMatch) {
      indicators.push({
        id: `url_brand_${brand.name}`,
        ruleCode: 'URL-08',
        ruleName: `Potential Brand Impersonation / Typosquatting (${brand.name})`,
        category: 'Brand Spoofing',
        severityWeight: 45,
        severity: 'HIGH',
        matchedValue: `${host} (Official: ${brand.officialDomains[0]})`,
        explanation: `The domain references or closely mimics "${brand.name}" while not matching its official domain (${brand.officialDomains.join(', ')}).`,
        recommendation: `Close this link and access ${brand.name} only via its verified domain (${brand.officialDomains[0]}) or official mobile app.`,
      });
      break;
    }
  }

  // 7. Redirection Parameters
  const foundRedirectParams: string[] = [];
  parsed.searchParams.forEach((value, key) => {
    const k = key.toLowerCase();
    if (REDIRECT_QUERY_KEYS.includes(k) || /^https?:\/\//i.test(value)) {
      foundRedirectParams.push(`${key}=${value.slice(0, 40)}`);
    }
  });
  if (foundRedirectParams.length > 0) {
    indicators.push({
      id: 'url_redirect_param',
      ruleCode: 'URL-09',
      ruleName: 'Open Redirection Query Indicator',
      category: 'Redirection Risk',
      severityWeight: 20,
      severity: 'MEDIUM',
      matchedValue: foundRedirectParams.join(', '),
      explanation: 'The URL carries redirection query parameters that can bounce users from a seemingly benign domain to an attacker-controlled page.',
      recommendation: 'Inspect where any redirect parameter points before trusting the link.',
    });
  }

  // 8. High-risk TLD
  const tld = hostParts[hostParts.length - 1] || '';
  if (HIGH_RISK_TLDS.includes(tld)) {
    indicators.push({
      id: 'url_tld',
      ruleCode: 'URL-10',
      ruleName: 'High-Abuse Top-Level Domain',
      category: 'Domain Reputation Pattern',
      severityWeight: 15,
      severity: 'MEDIUM',
      matchedValue: `.${tld}`,
      explanation: `The ".${tld}" top-level domain is frequently used in low-cost disposable phishing and scam campaigns.`,
      recommendation: 'Verify the sender and domain independently; official banks and government bodies rarely operate on these TLDs.',
    });
  }

  // 9. Suspicious Keywords in URL
  const matchedKeywords = SUSPICIOUS_URL_KEYWORDS.filter(
    (kw) => fullLower.includes(kw) && !isOfficialGovOrBank(host)
  );
  if (matchedKeywords.length >= 2) {
    indicators.push({
      id: 'url_keywords',
      ruleCode: 'URL-11',
      ruleName: 'Phishing-Associated URL Keywords',
      category: 'Social Engineering',
      severityWeight: 20,
      severity: 'HIGH',
      matchedValue: matchedKeywords.slice(0, 5).join(', '),
      explanation: 'Multiple urgency, account-verification, or reward keywords appear directly in the URL structure.',
      recommendation: 'Do not submit credentials or download APK files from links containing urgent verification paths.',
    });
  } else if (matchedKeywords.length === 1 && matchedKeywords[0] === 'apk') {
    indicators.push({
      id: 'url_apk',
      ruleCode: 'URL-12',
      ruleName: 'Direct Android APK Download Indicator',
      category: 'Malicious App Delivery',
      severityWeight: 35,
      severity: 'HIGH',
      matchedValue: '.apk / apk path',
      explanation: 'The URL references an Android APK package outside official app stores, a common vector for banking trojans and SMS stealers.',
      recommendation: 'Never install APK files downloaded from browsers, SMS, or WhatsApp.',
    });
  }

  // 10. Non-standard Port
  if (parsed.port && parsed.port !== '80' && parsed.port !== '443') {
    indicators.push({
      id: 'url_port',
      ruleCode: 'URL-13',
      ruleName: 'Non-Standard Network Port',
      category: 'Host Anomaly',
      severityWeight: 15,
      severity: 'MEDIUM',
      matchedValue: `Port :${parsed.port}`,
      explanation: 'Public consumer services run on standard ports 80/443. Non-standard ports often point to temporary phishing servers.',
      recommendation: 'Avoid entering credentials on public URLs using unusual port numbers.',
    });
  }

  void rootLabel;
  return { indicators, parsedHost: host, normalizedUrl: normalized };
}

function isOfficialGovOrBank(host: string): boolean {
  return (
    host.endsWith('.gov.in') ||
    host.endsWith('.nic.in') ||
    PROTECTED_BRANDS.some((b) => b.officialDomains.some((d) => host === d || host.endsWith(`.${d}`)))
  );
}

function buildIncompleteReport(
  category: AnalysisCategory,
  title: string,
  preview: string,
  reason: string
): AnalysisReport {
  return {
    id: generateId(),
    createdAt: new Date().toISOString(),
    category,
    categoryLabel: CATEGORY_LABELS[category],
    title,
    sanitizedPreview: sanitizeTextForStorage(preview || '(empty input)', 160),
    totalScore: 0,
    riskPercentage: null,
    maxPossibleScore: 100,
    riskLevel: 'UNDETERMINED',
    analysisStatus: 'incomplete',
    analysisType: 'heuristic',
    statusLabel: getRiskStatusLabel('UNDETERMINED'),
    scoreCalculationExplanation: buildScoreCalculation([], null),
    riskBasisLabel: getRiskBasisLabel('UNDETERMINED', 0),
    indicators: [],
    reasonsSummary: [reason],
    recommendations: getTierRecommendations('UNDETERMINED', []),
    limitations: [
      'Heuristic analysis could not be completed because the submitted input was missing, too short, or unreadable.',
      'No risk percentage is invented when analysis is incomplete.',
    ],
  };
}

export function analyzeUrl(input: UrlAnalysisInput): AnalysisReport {
  const trimmed = clampInput((input.url || '').trim(), INPUT_LIMITS.URL);
  const looksLikeDangerous = DANGEROUS_SCHEME_RE.test(trimmed);
  const looksLikeDomainOrLocal =
    looksLikeDangerous ||
    /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed) ||
    trimmed.includes('.') ||
    /^localhost(?::\d+)?(?:\/|$)/i.test(trimmed) ||
    trimmed.includes(':');

  if (!trimmed || trimmed.length < 4 || !looksLikeDomainOrLocal) {
    return buildIncompleteReport(
      'url',
      'URL Check — Incomplete Input',
      trimmed,
      'The provided text does not contain a complete domain, IP address, or URI scheme to inspect.'
    );
  }

  const { indicators, parsedHost, normalizedUrl } = evaluateUrlRules(trimmed);
  const riskPercentage = Math.min(100, indicators.reduce((sum, i) => sum + i.severityWeight, 0));
  const riskLevel = computeRiskLevel(riskPercentage, indicators);

  const reasonsSummary =
    indicators.length > 0
      ? indicators.map((ind) => `${ind.ruleName}: ${ind.explanation}`)
      : [
          'No structural phishing patterns (IP host, shortener, typosquatting, suspicious query redirects, or HTTP) matched our local heuristic rule set.',
          'Absence of heuristic indicators does NOT confirm the website is safe or verified by threat intelligence.',
        ];

  return {
    id: generateId(),
    createdAt: new Date().toISOString(),
    category: 'url',
    categoryLabel: CATEGORY_LABELS.url,
    title: parsedHost ? `URL Check: ${parsedHost}` : 'URL Check',
    sanitizedPreview: sanitizeTextForStorage(normalizedUrl, 160),
    totalScore: riskPercentage,
    riskPercentage,
    maxPossibleScore: 100,
    riskLevel,
    analysisStatus: 'complete',
    analysisType: 'heuristic',
    statusLabel: getRiskStatusLabel(riskLevel),
    scoreCalculationExplanation: buildScoreCalculation(indicators, riskPercentage),
    riskBasisLabel: getRiskBasisLabel(riskLevel, indicators.length),
    indicators,
    reasonsSummary,
    recommendations: getTierRecommendations(riskLevel, indicators),
    limitations: [
      'Heuristic lexical and structural analysis only — NOT verified live threat intelligence. CyberShield 2.0 never fetches, crawls, or executes submitted URLs.',
      'Cannot inspect live webpage DOM content, dynamic redirects performed by server code, or brand-new zero-day domains without lexical red flags.',
      'A LOW risk percentage (0–30%) does not guarantee the destination is safe.',
    ],
  };
}

export function analyzeQrPayload(input: QrAnalysisInput): AnalysisReport {
  const payload = clampInput(input.decodedText.trim(), INPUT_LIMITS.LONG_TEXT);
  const indicators: RuleIndicator[] = [];
  const lower = payload.toLowerCase();

  // Check if UPI payment link
  if (lower.startsWith('upi://')) {
    const queryPart = payload.split('?')[1] || '';
    const params = new URLSearchParams(queryPart);
    const pa = params.get('pa') || 'Unknown VPA';
    const am = params.get('am');
    const pn = params.get('pn') || 'Unspecified Payee';

    indicators.push({
      id: 'qr_upi_payment',
      ruleCode: 'QR-01',
      ruleName: 'UPI Payment Initiation URI Detected',
      category: 'Financial QR',
      severityWeight: 25,
      severity: 'MEDIUM',
      matchedValue: `Payee: ${pn} (${pa})${am ? ` · Preset Amount: ₹${am}` : ''}`,
      explanation: 'Scanning a UPI QR code initiates an outgoing payment from your account. Scammers falsely claim you must scan a QR code and enter your UPI PIN to RECEIVE money.',
      recommendation: 'Remember: You NEVER need to scan a QR code or enter a UPI PIN to receive funds.',
    });

    if (am && Number(am) > 0) {
      indicators.push({
        id: 'qr_upi_preset_amount',
        ruleCode: 'QR-02',
        ruleName: 'Pre-filled Outgoing Payment Amount',
        category: 'Financial QR',
        severityWeight: 25,
        severity: 'MEDIUM',
        matchedValue: `Amount ₹${am}`,
        explanation: 'The QR code automatically pre-fills a specific debit amount. In marketplace and refund scams, attackers send preset payment QRs disguised as "cashback" or "refund" vouchers.',
        recommendation: 'Cancel the transaction immediately if you expected to receive money rather than pay.',
      });
    }

    const upiContext = `${pa} ${pn} ${params.get('tn') || ''}`.toLowerCase();
    if (/(refund|cashback|prize|lottery|helpdesk|support|reward|kyc|claim)/.test(upiContext)) {
      indicators.push({
        id: 'qr_upi_refund_lure',
        ruleCode: 'QR-02L',
        ruleName: 'Refund / Reward / Support Lure in UPI Payee Details',
        category: 'Financial QR',
        severityWeight: 20,
        severity: 'HIGH',
        matchedValue: sanitizeTextForStorage(`${pn} (${pa})`, 80),
        explanation: 'The UPI payee name or handle uses refund, cashback, prize, or support terminology—a hallmark of "scan to receive" debit scams.',
        recommendation: 'Reject immediately. Legitimate refunds are credited automatically without scanning a QR code.',
      });
    }
  } else if (lower.startsWith('tel:') || lower.startsWith('smsto:') || lower.startsWith('sms:')) {
    indicators.push({
      id: 'qr_telecom_action',
      ruleCode: 'QR-03',
      ruleName: 'Automatic Call / SMS Trigger URI',
      category: 'Device Action',
      severityWeight: 20,
      severity: 'MEDIUM',
      matchedValue: sanitizeTextForStorage(payload, 80),
      explanation: 'This QR code triggers a phone call or pre-composed SMS, which can be abused for USSD call-forwarding or premium-rate scams.',
      recommendation: 'Inspect the phone number and message text carefully before confirming any call or SMS.',
    });
  } else if (lower.startsWith('wifi:')) {
    indicators.push({
      id: 'qr_wifi_config',
      ruleCode: 'QR-04',
      ruleName: 'Wi-Fi Auto-Connect Configuration',
      category: 'Network Risk',
      severityWeight: 15,
      severity: 'MEDIUM',
      matchedValue: 'WIFI: network configuration',
      explanation: 'Connecting to untrusted public or rogue Wi-Fi networks via QR codes can expose unencrypted traffic to interception.',
      recommendation: 'Only join Wi-Fi networks from trusted venues and avoid sensitive banking over public Wi-Fi.',
    });
  }

  // Extract any URL or dangerous URI scheme embedded in QR payload and run URL analyzer rules
  const urlMatch = payload.match(/(https?:\/\/[^\s]+|(?:www\.)[a-zA-Z0-9-]+\.[a-zA-Z]{2,}[^\s]*)/i);
  const bareDomainMatch =
    !lower.startsWith('upi://') &&
    !lower.startsWith('wifi:') &&
    !lower.startsWith('tel:') &&
    !lower.startsWith('smsto:') &&
    !lower.startsWith('sms:') &&
    (DANGEROUS_SCHEME_RE.test(payload) ||
      /^(?:[a-z0-9-]+\.)+(?:com|in|org|net|xyz|top|click|tk|ml|ga|cf|gq|gov|edu|io|co|uk|ru|info|shop|biz|app|online|site)(?:\/|\?|#|$)/i.test(
        payload
      ));
  if (urlMatch || bareDomainMatch) {
    const candidateUrl = urlMatch ? urlMatch[0] : payload;
    const urlEval = evaluateUrlRules(candidateUrl);
    indicators.push(...urlEval.indicators);
  }

  if (/\.(apk|exe|bat|scr|dmg|zip)(\?|$)/i.test(lower)) {
    indicators.push({
      id: 'qr_executable',
      ruleCode: 'QR-05',
      ruleName: 'Executable or APK Download Payload',
      category: 'Malicious Delivery',
      severityWeight: 45,
      severity: 'HIGH',
      matchedValue: sanitizeTextForStorage(payload, 80),
      explanation: 'The QR code points toward an executable installer or Android APK package outside verified app stores.',
      recommendation: 'Do not download or install software delivered via QR codes.',
    });
  }

  if (!payload || payload.length < 3) {
    return buildIncompleteReport(
      'qr',
      `QR Scan: ${input.fileName || 'Unreadable Image'}`,
      payload,
      'No readable QR payload could be decoded or analyzed from this image.'
    );
  }

  const riskPercentage = Math.min(100, indicators.reduce((sum, i) => sum + i.severityWeight, 0));
  const riskLevel = computeRiskLevel(riskPercentage, indicators);

  return {
    id: generateId(),
    createdAt: new Date().toISOString(),
    category: 'qr',
    categoryLabel: CATEGORY_LABELS.qr,
    title: `QR Scan: ${input.fileName}`,
    sanitizedPreview: sanitizeTextForStorage(payload, 180),
    extractedDestination: payload,
    totalScore: riskPercentage,
    riskPercentage,
    maxPossibleScore: 100,
    riskLevel,
    analysisStatus: 'complete',
    analysisType: 'heuristic',
    statusLabel: getRiskStatusLabel(riskLevel),
    scoreCalculationExplanation: buildScoreCalculation(indicators, riskPercentage),
    riskBasisLabel: getRiskBasisLabel(riskLevel, indicators.length),
    indicators,
    reasonsSummary:
      indicators.length > 0
        ? indicators.map((i) => `${i.ruleName}: ${i.explanation}`)
        : [
            'Decoded QR payload as plain text without triggering URL or UPI payment heuristic rules.',
            'Always visually inspect the plain-text destination below before taking any action; absence of triggers does not verify safety.',
          ],
    recommendations: getTierRecommendations(riskLevel, indicators),
    limitations: [
      'Heuristic local browser inspection (jsQR) only — NOT verified live threat intelligence. No image is uploaded to external servers.',
      'CyberShield 2.0 never automatically opens or redirects to scanned QR destinations.',
      'Physical sticker-swapping fraud cannot be detected from digital payload alone without confirming payee identity.',
    ],
  };
}

interface TextRuleDef {
  id: string;
  ruleCode: string;
  ruleName: string;
  category: string;
  severityWeight: number;
  severity: RiskLevel;
  patterns: RegExp[];
  explanation: string;
  recommendation: string;
}

const PHISHING_RULES: TextRuleDef[] = [
  {
    id: 'phish_urgency',
    ruleCode: 'MSG-01',
    ruleName: 'Urgent Account Suspension or Disconnection Threat',
    category: 'Urgency Manipulation',
    severityWeight: 25,
    severity: 'HIGH',
    patterns: [
      /\b(account (will be )?(blocked|suspended|closed|frozen|deactivated)|kyc (expired|pending|update|suspended)|electricity (will be )?disconnected|last warning|within 24 hours|immediately|urgent action)\b/i,
    ],
    explanation: 'Phishing messages manufacture artificial panic ("KYC expired today", "electricity disconnected tonight") so you click without verifying.',
    recommendation: 'Check your account directly inside the official app or website—never via the link inside an urgent SMS or email.',
  },
  {
    id: 'phish_credentials',
    ruleCode: 'MSG-02',
    ruleName: 'OTP, Password, or Banking Credential Solicitation',
    category: 'Credential Harvesting',
    severityWeight: 40,
    severity: 'HIGH',
    patterns: [
      /\b(share otp|enter otp|verify password|confirm pin|cvv|card details|netbanking login|update pan|aadhaar update|upi pin)\b/i,
    ],
    explanation: 'Requesting passwords, OTPs, or banking PINs via links or replies is a primary indicator of credential harvesting.',
    recommendation: 'Never enter OTPs or passwords through links received in SMS, WhatsApp, or email.',
  },
  {
    id: 'phish_bank_impersonation',
    ruleCode: 'MSG-03',
    ruleName: 'Fake Banking, UPI, or Tax Refund Notification',
    category: 'Financial Impersonation',
    severityWeight: 25,
    severity: 'HIGH',
    patterns: [
      /\b(dear customer|sbi|hdfc|icici|axis bank|paytm|phonepe|gpay|income tax refund|tax refund approved|rbi|upi cashback|credit limit increase)\b/i,
    ],
    explanation: 'Attackers impersonate major banks, UPI apps, or tax portals using generic greetings ("Dear Customer") to harvest credentials.',
    recommendation: 'Verify bank or tax notifications strictly on official portals (.gov.in or your bank’s official app).',
  },
  {
    id: 'phish_reward_lottery',
    ruleCode: 'MSG-04',
    ruleName: 'Unsolicited Reward, Cashback, or Job Offer Lure',
    category: 'Reward Bait',
    severityWeight: 30,
    severity: 'HIGH',
    patterns: [
      /\b(congratulations|you have won|claim your reward|lucky winner|free gift|voucher|cashback credited|work from home|earn daily|part-time job)\b/i,
    ],
    explanation: 'Unsolicited prizes, cashbacks, and effortless daily-income job offers are common lures for advance-fee and task scams.',
    recommendation: 'Ignore unsolicited prize claims and verify job offers only through verified company career pages.',
  },
  {
    id: 'phish_delivery',
    ruleCode: 'MSG-05',
    ruleName: 'Fake Delivery, India Post, or Customs Reschedule Notice',
    category: 'Delivery Smishing',
    severityWeight: 25,
    severity: 'HIGH',
    patterns: [
      /\b(india post|parcel|package|delivery failed|incomplete address|redelivery fee|customs duty|warehouse|track your order)\b/i,
    ],
    explanation: 'Smishing campaigns impersonate postal and courier services claiming an incomplete address and asking for a small "redelivery fee" to steal card data.',
    recommendation: 'Track deliveries directly on the courier’s official app or e-commerce order history page.',
  },
];

export function analyzePhishingMessage(input: PhishingMessageInput): AnalysisReport {
  const safeSender = input.senderInfo ? clampInput(input.senderInfo, INPUT_LIMITS.SHORT_FIELD) : '';
  const safeMessage = clampInput(input.messageText, INPUT_LIMITS.LONG_TEXT);
  const fullText = `${safeSender ? `${safeSender} ` : ''}${safeMessage}`.trim();
  const indicators: RuleIndicator[] = [];
  const matchedTokens: string[] = [];

  for (const rule of PHISHING_RULES) {
    for (const regex of rule.patterns) {
      const match = fullText.match(regex);
      if (match) {
        matchedTokens.push(match[0]);
        indicators.push({
          id: rule.id,
          ruleCode: rule.ruleCode,
          ruleName: rule.ruleName,
          category: rule.category,
          severityWeight: rule.severityWeight,
          severity: rule.severity,
          matchedValue: match[0],
          explanation: rule.explanation,
          recommendation: rule.recommendation,
        });
        break;
      }
    }
  }

  // Extract embedded URLs inside message and inspect them safely
  const extractedUrls = fullText.match(/(https?:\/\/[^\s<>"']+|(?:www\.)[a-zA-Z0-9-]+\.[a-zA-Z]{2,}[^\s<>"']*)/gi) || [];
  if (extractedUrls.length > 0) {
    const boundedUrls = extractedUrls.slice(0, 3);
    matchedTokens.push(...boundedUrls.map((u) => u.slice(0, 120)));
    let urlIndicatorsAdded = 0;
    for (const u of boundedUrls) {
      const urlEval = evaluateUrlRules(u);
      for (const ui of urlEval.indicators) {
        if (!indicators.some((existing) => existing.id === ui.id)) {
          indicators.push(ui);
          urlIndicatorsAdded++;
        }
      }
    }
    const firstUrl = boundedUrls[0];
    if (urlIndicatorsAdded === 0 && firstUrl) {
      indicators.push({
        id: 'phish_contains_link',
        ruleCode: 'MSG-06',
        ruleName: 'Embedded External Link in Unsolicited Message',
        category: 'Link Verification',
        severityWeight: 15,
        severity: 'MEDIUM',
        matchedValue: sanitizeTextForStorage(firstUrl, 70),
        explanation: 'Even when a link passes basic lexical checks, clicking links directly from unexpected emails or SMS carries phishing risk.',
        recommendation: 'Type the organization’s official web address manually rather than clicking message links.',
      });
    }
  }

  // Check free webmail sender claiming institutional authority
  if (
    safeSender &&
    /@(gmail|yahoo|hotmail|outlook|proton)\./i.test(safeSender) &&
    /\b(bank|rbi|tax|police|support|official|hdfc|sbi|icici|amazon|govt)\b/i.test(fullText)
  ) {
    indicators.push({
      id: 'phish_free_email_spoof',
      ruleCode: 'MSG-07',
      ruleName: 'Public Webmail Sender Impersonating Official Institution',
      category: 'Sender Spoofing',
      severityWeight: 35,
      severity: 'HIGH',
      matchedValue: sanitizeTextForStorage(safeSender, 60),
      explanation: 'Banks, government bodies, and major brands send official alerts from their own corporate domains, never free Gmail/Yahoo accounts.',
      recommendation: 'Mark the email as phishing and do not reply.',
    });
  }

  const alphaNumCount = (safeMessage.match(/[a-zA-Z0-9\u0900-\u0DFF]/g) || []).length;
  if (!safeMessage.trim() || alphaNumCount < 3) {
    return buildIncompleteReport(
      'phishing_msg',
      `${input.channel.toUpperCase()} Message Inspection — Incomplete Input`,
      safeMessage,
      'The message text is empty or too short to evaluate reliably for phishing indicators.'
    );
  }

  const riskPercentage = Math.min(100, indicators.reduce((sum, i) => sum + i.severityWeight, 0));
  const riskLevel = computeRiskLevel(riskPercentage, indicators);

  return {
    id: generateId(),
    createdAt: new Date().toISOString(),
    category: 'phishing_msg',
    categoryLabel: CATEGORY_LABELS.phishing_msg,
    title: `${input.channel.toUpperCase()} Message Inspection`,
    sanitizedPreview: sanitizeTextForStorage(safeMessage, 180),
    totalScore: riskPercentage,
    riskPercentage,
    maxPossibleScore: 100,
    riskLevel,
    analysisStatus: 'complete',
    analysisType: 'heuristic',
    statusLabel: getRiskStatusLabel(riskLevel),
    scoreCalculationExplanation: buildScoreCalculation(indicators, riskPercentage),
    riskBasisLabel: getRiskBasisLabel(riskLevel, indicators.length),
    indicators,
    highlightedTokens: Array.from(new Set(matchedTokens)).slice(0, INPUT_LIMITS.MAX_HIGHLIGHT_TOKENS),
    reasonsSummary:
      indicators.length > 0
        ? indicators.map((i) => `${i.ruleName}: ${i.explanation}`)
        : [
            'No common phishing keywords, credential traps, or suspicious URL patterns were matched.',
            'Spear-phishing messages crafted with polite, custom language can still evade heuristic checks.',
          ],
    recommendations: getTierRecommendations(riskLevel, indicators),
    limitations: [
      'Heuristic pattern-based text inspection only — NOT verified threat intelligence or live DKIM/SPF header validation.',
      'Polite or highly personalized spear-phishing messages without urgency triggers may score LOW (0–30%); always verify unexpected requests.',
    ],
  };
}

export function analyzeApplicationRisk(input: AppAwarenessInput): AnalysisReport {
  const safeAppName = clampInput(input.appName, INPUT_LIMITS.SHORT_FIELD);
  const safeDesc = clampInput(input.description, INPUT_LIMITS.LONG_TEXT);
  const indicators: RuleIndicator[] = [];
  const combinedText = `${safeAppName} ${safeDesc}`.toLowerCase();

  // 1. Unknown/Sideloaded source
  if (input.installSource !== 'official_store') {
    const sourceLabelMap: Record<AppAwarenessInput['installSource'], string> = {
      official_store: 'Official App Store',
      apk_link: 'Direct APK Download Link',
      messaging_app: 'WhatsApp / Telegram Shared File',
      third_party_site: 'Third-Party APK Website',
      unknown: 'Unknown Installation Source',
    };
    indicators.push({
      id: 'app_unknown_source',
      ruleCode: 'APP-01',
      ruleName: 'Non-Official / Sideloaded Application Source',
      category: 'Distribution Channel',
      severityWeight: 35,
      severity: 'HIGH',
      matchedValue: sourceLabelMap[input.installSource],
      explanation: 'Apps shared as APK files via WhatsApp, Telegram, SMS links, or unverified websites bypass official store security screening and are the primary delivery method for banking trojans.',
      recommendation: 'Install apps exclusively from Google Play Store or Apple App Store, and keep "Install unknown apps" disabled.',
    });
  }

  // 2. Accessibility permissions
  if (input.requestedPermissions.includes('accessibility') || /accessibility/i.test(combinedText)) {
    indicators.push({
      id: 'app_accessibility',
      ruleCode: 'APP-02',
      ruleName: 'Accessibility Service Permission Risk',
      category: 'High-Privilege Permission',
      severityWeight: 35,
      severity: 'HIGH',
      matchedValue: 'Accessibility Service access',
      explanation: 'Accessibility permissions allow an app to read everything on screen, capture banking PINs, and tap buttons automatically without user consent.',
      recommendation: 'Never grant Accessibility Service access to utility, loan, rewards, or support apps.',
    });
  }

  // 3. SMS & Contacts access
  const hasSms = input.requestedPermissions.includes('sms') || /\bsms\b|read messages/i.test(combinedText);
  const hasContacts = input.requestedPermissions.includes('contacts') || /\bcontacts\b|call log/i.test(combinedText);
  if (hasSms || hasContacts) {
    indicators.push({
      id: 'app_sms_contacts',
      ruleCode: 'APP-03',
      ruleName: 'Excessive SMS / Contacts / Call-Log Access',
      category: 'Data & OTP Exposure',
      severityWeight: hasSms && hasContacts ? 30 : 20,
      severity: hasSms ? 'HIGH' : 'MEDIUM',
      matchedValue: [hasSms ? 'Read/Send SMS' : '', hasContacts ? 'Contacts/Call Logs' : ''].filter(Boolean).join(' + '),
      explanation: 'SMS permission lets malicious apps silently intercept bank OTPs, while Contacts access is abused by predatory loan apps to harass family members.',
      recommendation: 'Deny SMS and Contacts permissions to apps that do not strictly require them for core functionality.',
    });
  }

  // 4. Remote control misuse
  const remoteKeywords = ['anydesk', 'teamviewer', 'quicksupport', 'rustdesk', 'screen share', 'screenshare', 'remote control', 'support caller'];
  const matchedRemote = remoteKeywords.find((kw) => combinedText.includes(kw));
  if (input.requestedPermissions.includes('screen_control') || matchedRemote) {
    indicators.push({
      id: 'app_remote_control',
      ruleCode: 'APP-04',
      ruleName: 'Remote Desktop / Screen-Control Misuse Risk',
      category: 'Remote Access Fraud',
      severityWeight: 40,
      severity: 'HIGH',
      matchedValue: matchedRemote || 'Remote screen / device control permission',
      explanation: 'Scammers posing as bank support, KYC agents, or courier staff instruct victims to install remote-control apps (like AnyDesk or QuickSupport) so they can watch OTPs or control banking apps.',
      recommendation: 'Never install or share a session code for a remote-access app at the request of an unsolicited caller.',
    });
  }

  // 5. Device Admin / Overlay / Install Packages
  if (input.requestedPermissions.includes('device_admin') || input.requestedPermissions.includes('install_packages')) {
    indicators.push({
      id: 'app_device_admin',
      ruleCode: 'APP-05',
      ruleName: 'Device Administrator or Package-Install Privilege',
      category: 'Persistence & Control',
      severityWeight: 30,
      severity: 'HIGH',
      matchedValue: 'Device Admin / Install Unknown Apps',
      explanation: 'Device Administrator privileges prevent easy uninstallation, while package-install rights let dropper apps silently install additional malicious payloads.',
      recommendation: 'Revoke Device Admin status in Settings before uninstalling suspicious applications.',
    });
  }

  // 6. Modded / Loan / KYC APK patterns
  if (/\b(mod|cracked|premium unlocked|instant loan|easy loan|kyc update|vahan|e-challan|traffic challan|rto|pm kisan)\b/i.test(combinedText)) {
    indicators.push({
      id: 'app_lure_pattern',
      ruleCode: 'APP-06',
      ruleName: 'High-Risk App Lure Pattern (Modded / Fake Gov / Instant Loan)',
      category: 'Social Engineering',
      severityWeight: 25,
      severity: 'HIGH',
      matchedValue: sanitizeTextForStorage(input.appName, 45),
      explanation: 'Fake RTO e-challan, PM-Kisan, bank KYC, instant-loan, and cracked "mod" APKs are widely documented malware disguises.',
      recommendation: 'Download government and banking apps only from verified developer accounts on official app stores.',
    });
  }

  if (!safeAppName.trim()) {
    return buildIncompleteReport(
      'app_risk',
      'App Risk Check — Incomplete Input',
      safeDesc,
      'Application name or APK filename was missing, so risk could not be determined.'
    );
  }

  const riskPercentage = Math.min(100, indicators.reduce((sum, i) => sum + i.severityWeight, 0));
  const riskLevel = computeRiskLevel(riskPercentage, indicators);

  return {
    id: generateId(),
    createdAt: new Date().toISOString(),
    category: 'app_risk',
    categoryLabel: CATEGORY_LABELS.app_risk,
    title: `App Assessment: ${sanitizeTextForStorage(input.appName, 45)}`,
    sanitizedPreview: sanitizeTextForStorage(`${input.appName} — ${input.description}`, 180),
    totalScore: riskPercentage,
    riskPercentage,
    maxPossibleScore: 100,
    riskLevel,
    analysisStatus: 'complete',
    analysisType: 'heuristic',
    statusLabel: getRiskStatusLabel(riskLevel),
    scoreCalculationExplanation: buildScoreCalculation(indicators, riskPercentage),
    riskBasisLabel: getRiskBasisLabel(riskLevel, indicators.length),
    indicators,
    reasonsSummary:
      indicators.length > 0
        ? indicators.map((i) => `${i.ruleName}: ${i.explanation}`)
        : [
            'No high-risk sideloading channels or invasive permission patterns were flagged based on the provided details.',
            'Always verify the developer name, review count, and official store listing before installing.',
          ],
    recommendations: getTierRecommendations(riskLevel, indicators),
    limitations: [
      'Heuristic educational assessment only — CyberShield 2.0 does NOT scan installed apps on your phone or inspect APK binary code.',
      'Does not guarantee malware detection; suspicious APK files should never be executed on personal devices.',
    ],
  };
}
