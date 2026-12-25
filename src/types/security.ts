export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'UNDETERMINED';

export type AnalysisStatus = 'complete' | 'incomplete';

export type AnalysisCategory =
  | 'url'
  | 'qr'
  | 'phishing_msg'
  | 'app_risk';

export type AppPage =
  | 'home'
  | 'dashboard'
  | 'url-analyzer'
  | 'qr-scanner'
  | 'phishing-analyzer'
  | 'app-awareness'
  | 'learning-center'
  | 'report-history'
  | 'reporting'
  | 'account';

export interface RuleIndicator {
  id: string;
  ruleCode: string;
  ruleName: string;
  category: string;
  severityWeight: number;
  severity: RiskLevel;
  matchedValue?: string;
  explanation: string;
  recommendation: string;
}

export interface AnalysisReport {
  id: string;
  createdAt: string;
  category: AnalysisCategory;
  categoryLabel: string;
  title: string;
  sanitizedPreview: string;
  totalScore: number;
  riskPercentage: number | null;
  maxPossibleScore: number;
  riskLevel: RiskLevel;
  analysisStatus?: AnalysisStatus;
  analysisType?: 'heuristic';
  statusLabel?: string;
  scoreCalculationExplanation?: string;
  riskBasisLabel: string;
  indicators: RuleIndicator[];
  reasonsSummary: string[];
  recommendations: string[];
  limitations: string[];
  highlightedTokens?: string[];
  extractedDestination?: string;
  isEducationalSample?: boolean;
}

export interface UrlAnalysisInput {
  url: string;
}

export interface QrAnalysisInput {
  decodedText: string;
  fileName: string;
  fileSizeBytes: number;
}

export interface PhishingMessageInput {
  channel: 'email' | 'sms' | 'messaging';
  senderInfo?: string;
  messageText: string;
}

export interface AppAwarenessInput {
  appName: string;
  installSource: 'official_store' | 'apk_link' | 'messaging_app' | 'third_party_site' | 'unknown';
  requestedPermissions: string[];
  description: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LearningModule {
  id: string;
  slug: string;
  title: string;
  summary: string;
  threatLevelContext: string;
  explanation: string;
  realisticExample: {
    scenarioTitle: string;
    sampleContent: string;
    redFlags: string[];
  };
  warningSigns: string[];
  preventionTips: string[];
  postIncidentSteps: string[];
  quiz: QuizQuestion[];
}

export interface QuizModuleResult {
  moduleId: string;
  score: number;
  totalQuestions: number;
  completedAt: string;
  selectedAnswers: Record<string, number>;
}

export interface DemoUser {
  id: string;
  fullName: string;
  email: string;
  role: 'Student' | 'Educator' | 'Awareness Learner';
  createdAt: string;
  isDemoAccount: boolean;
}

export interface StoredDemoCredential {
  user: DemoUser;
  passwordHashHex: string;
  saltHex: string;
}

export interface SecurityDashboardStats {
  totalAnalyses: number;
  lowCount: number;
  mediumCount: number;
  highCount: number;
  undeterminedCount: number;
  highAndCriticalCount: number;
  averageRiskScore: number | null;
  qrAnalysesCount: number;
  phishingCount: number;
  urlCount: number;
  appRiskCount: number;
  riskDistribution: Record<RiskLevel, number>;
  awarenessScorePercent: number;
  completedModulesCount: number;
  totalModulesCount: number;
}
