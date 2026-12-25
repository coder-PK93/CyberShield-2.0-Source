export type LanguageCode = 'en' | 'hi' | 'kn' | 'ta' | 'te' | 'mr';

export interface LanguageOption {
  code: LanguageCode;
  nativeLabel: string;
  englishLabel: string;
  htmlLang: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', nativeLabel: 'English', englishLabel: 'English', htmlLang: 'en' },
  { code: 'hi', nativeLabel: 'हिन्दी', englishLabel: 'Hindi', htmlLang: 'hi' },
  { code: 'kn', nativeLabel: 'ಕನ್ನಡ', englishLabel: 'Kannada', htmlLang: 'kn' },
  { code: 'ta', nativeLabel: 'தமிழ்', englishLabel: 'Tamil', htmlLang: 'ta' },
  { code: 'te', nativeLabel: 'తెలుగు', englishLabel: 'Telugu', htmlLang: 'te' },
  { code: 'mr', nativeLabel: 'मराठी', englishLabel: 'Marathi', htmlLang: 'mr' },
];

export const DEFAULT_LANGUAGE: LanguageCode = 'en';

export function resolveLanguage(value: string | null | undefined): LanguageCode {
  if (
    value === 'en' ||
    value === 'hi' ||
    value === 'kn' ||
    value === 'ta' ||
    value === 'te' ||
    value === 'mr'
  ) {
    return value;
  }
  return DEFAULT_LANGUAGE;
}

export function formatTemplate(
  template: string,
  values: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    values[key] !== undefined ? String(values[key]) : `{${key}}`
  );
}

export interface Translations {
  common: {
    brandName: string;
    openMenu: string;
    closeMenu: string;
    dismissNotice: string;
    demoLogin: string;
    educationalSample: string;
    inspect: string;
    cancel: string;
    confirm: string;
    delete: string;
    copyText: string;
    copied: string;
    languageLabel: string;
    footerTagline: string;
    emergencyHelplineFooter: string;
  };
  nav: {
    sections: {
      overview: string;
      analyzers: string;
      action: string;
    };
    items: {
      home: string;
      dashboard: string;
      urlAnalyzer: string;
      qrScanner: string;
      phishingAnalyzer: string;
      appAwareness: string;
      learningCenter: string;
      reportHistory: string;
      reporting: string;
      account: string;
    };
    top: {
      home: string;
      dashboard: string;
      learning: string;
      history: string;
    };
    pageTitles: {
      home: string;
      dashboard: string;
      'url-analyzer': string;
      'qr-scanner': string;
      'phishing-analyzer': string;
      'app-awareness': string;
      'learning-center': string;
      'report-history': string;
      reporting: string;
      account: string;
    };
    helplineTitle: string;
    helplineDomain: string;
  };
  risk: {
    LOW: string;
    MEDIUM: string;
    HIGH: string;
    UNDETERMINED: string;
    shortLow: string;
    shortMed: string;
    shortHigh: string;
    unableToDetermine: string;
    riskScoreLabel: string;
    threatLevelLabel: string;
    statusLabel: string;
    statuses: {
      LOW: string;
      MEDIUM: string;
      HIGH: string;
      UNDETERMINED: string;
    };
    heuristicBadge: string;
    heuristicNoticeTitle: string;
    heuristicNoticeBody: string;
    calculationHeader: string;
    averageRiskScore: string;
    recentTrendTitle: string;
    recentTrendSub: string;
    noScoredScans: string;
    lowCount: string;
    mediumCount: string;
    highCount: string;
    undeterminedCount: string;
    ruleWeightTotal: string;
    totalReports: string;
    emptyDistribution: string;
    basisTemplate: string;
    basisUndetermined: string;
    calcZero: string;
    calcUndetermined: string;
    calcCapped: string;
    calcTotal: string;
    scaleHeading: string;
    scaleDesc: {
      LOW: string;
      MEDIUM: string;
      HIGH: string;
    };
    tierRecommendations: {
      LOW: string[];
      MEDIUM: string[];
      HIGH: string[];
      UNDETERMINED: string[];
    };
  };
  categories: {
    all: string;
    url: string;
    qr: string;
    phishing_msg: string;
    app_risk: string;
  };
  home: {
    badgeTitle: string;
    badgeSubtitle: string;
    heroTitle: string;
    heroSubtitle: string;
    ctaStart: string;
    ctaLearning: string;
    ctaHelpline: string;
    heroImgAlt: string;
    heroFallbackTitle: string;
    heroFallbackSub: string;
    heroModulesCount: string;
    savedReportsCount: string;
    stats: {
      helplineTitle: string;
      helplineDesc: string;
      modulesValue: string;
      modulesTitle: string;
      modulesDesc: string;
      localValue: string;
      localTitle: string;
      localDesc: string;
      guessworkValue: string;
      guessworkTitle: string;
      guessworkDesc: string;
    };
    modulesHeading: string;
    modulesSubheading: string;
    viewDashboard: string;
    openAnalyzer: string;
    modules: {
      url: { title: string; description: string; ruleFocus: string };
      qr: { title: string; description: string; ruleFocus: string };
      phishing: { title: string; description: string; ruleFocus: string };
      app: { title: string; description: string; ruleFocus: string };
    };
    briefingsHeading: string;
    briefingsSubheading: string;
    studyAllModules: string;
    awarenessSuffix: string;
    advisories: Array<{ category: string; severity: string; title: string; summary: string }>;
    rulesHeading: string;
    rulesSubheading: string;
    rules: Array<{ title: string; desc: string }>;
    browseHistory: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    newCheck: string;
    disclaimerTitle: string;
    disclaimerBody: string;
    kpis: {
      totalAnalyses: string;
      totalAnalysesSub: string;
      lowRisk: string;
      lowRiskSub: string;
      mediumRisk: string;
      mediumRiskSub: string;
      highRisk: string;
      highRiskSub: string;
      avgRisk: string;
      avgRiskSub: string;
      awarenessScore: string;
      quizzesCompletedSub: string;
    };
    distributionTitle: string;
    distributionSub: string;
    byModuleTitle: string;
    byModuleSub: string;
    breakdown: {
      url: string;
      qr: string;
      phishing: string;
      app: string;
    };
    recentTitle: string;
    recentSub: string;
    manageHistory: string;
    emptyLog: string;
    runFirst: string;
    trainingTitle: string;
    trainingDesc: string;
    modulesCompletedLabel: string;
    continueLearning: string;
  };
  resultCard: {
    transparentEngine: string;
    howToReport: string;
    runNewCheck: string;
    decodedQrHeader: string;
    qrWarning: string;
    hideVisitCaution: string;
    manualVisitCaution: string;
    preVisitTitle: string;
    preVisitBody: string;
    sanitizedPreviewHeader: string;
    reasonsHeader: string;
    indicatorsHeader: string;
    totalRuleWeight: string;
    noIndicatorsTitle: string;
    noIndicatorsBody: string;
    matchedSignal: string;
    recommendedAction: string;
    recommendedActionsHeader: string;
    limitationsHeader: string;
  };
  urlAnalyzer: {
    badge: string;
    title: string;
    subtitle: string;
    inputLabel: string;
    placeholder: string;
    inspecting: string;
    analyzeBtn: string;
    samplesLabel: string;
    samples: {
      phishing: string;
      ipApk: string;
      official: string;
    };
    errorEmpty: string;
    errorTooLong: string;
    errorRejected: string;
    loadingTitle: string;
    loadingSub: string;
  };
  qrScanner: {
    badge: string;
    title: string;
    subtitle: string;
    dropTitle: string;
    dropSub: string;
    samplesLabel: string;
    samples: {
      upiRefund: string;
      phishingShort: string;
      officialPortal: string;
    };
    previewAlt: string;
    previewPlaceholder: string;
    decoding: string;
    errorDimensions: string;
    errorCanvas: string;
    errorNotDetected: string;
    errorDecode: string;
    errorReadImage: string;
    errorFormat: string;
    errorSize: string;
    errorSignature: string;
    errorDisk: string;
    errorSampleGen: string;
  };
  phishingAnalyzer: {
    badge: string;
    title: string;
    subtitle: string;
    channelLabel: string;
    channels: {
      sms: string;
      email: string;
      messaging: string;
    };
    senderLabel: string;
    senderPlaceholder: string;
    bodyLabel: string;
    bodyPlaceholder: string;
    samplesLabel: string;
    samples: {
      bankKyc: string;
      parcelDelivery: string;
      lotteryJob: string;
    };
    analyzingBtn: string;
    analyzeBtn: string;
    errorEmpty: string;
    errorTooLong: string;
  };
  appAwareness: {
    badge: string;
    title: string;
    subtitle: string;
    boundaryNote: string;
    appNameLabel: string;
    appNamePlaceholder: string;
    sourceLabel: string;
    sources: {
      official_store: string;
      messaging_app: string;
      apk_link: string;
      third_party_site: string;
      unknown: string;
    };
    permissionsLabel: string;
    selected: string;
    permissions: {
      accessibility: string;
      sms: string;
      contacts: string;
      screen_control: string;
      device_admin: string;
      install_packages: string;
    };
    descLabel: string;
    descPlaceholder: string;
    samplesLabel: string;
    samples: {
      eChallan: string;
      remoteSupport: string;
    };
    evaluatingBtn: string;
    assessBtn: string;
    errorEmpty: string;
  };
  learningCenter: {
    badge: string;
    title: string;
    subtitle: string;
    completedLabel: string;
    awarenessScoreLabel: string;
    notYetScored: string;
    resetProgress: string;
    bannerAlt: string;
    bannerFallback: string;
    curriculumHeading: string;
    modulePrefix: string;
    studyGuideTab: string;
    moduleQuizTab: string;
    overviewHeading: string;
    realisticExampleLabel: string;
    whyDangerousLabel: string;
    warningSignsHeading: string;
    preventionTipsHeading: string;
    postIncidentHeading: string;
    takeQuizBtn: string;
    quizResultRecorded: string;
    quizDashboardUpdated: string;
    retakeQuizBtn: string;
    explanationLabel: string;
    backToGuideBtn: string;
    submitQuizBtn: string;
    moduleMeta: Record<string, { title: string; threatLevelContext: string }>;
  };
  reportHistory: {
    backToList: string;
    deleteThisReport: string;
    title: string;
    subtitle: string;
    loadSamples: string;
    clearAll: string;
    confirmDeleteAll: string;
    searchPlaceholder: string;
    filterCategoryAria: string;
    filterRiskAria: string;
    allRiskLevels: string;
    emptyNoneTitle: string;
    emptyMatchTitle: string;
    emptyNoneDesc: string;
    emptyMatchDesc: string;
    startAnalysisBtn: string;
    scoreLabel: string;
    viewDetails: string;
    deleteReportAria: string;
  };
  reporting: {
    badge: string;
    title: string;
    subtitle: string;
    helplineLabel: string;
    helplineDesc: string;
    callBtn: string;
    portalLabel: string;
    portalDesc: string;
    openPortalBtn: string;
    emergencyHeading: string;
    emergencySteps: string[];
    bankHeading: string;
    bankTips: string[];
    evidenceHeading: string;
    evidenceTips: string[];
  };
  account: {
    dashboardTitle: string;
    dashboardSubtitle: string;
    signOut: string;
    profileRole: string;
    sessionStorage: string;
    sessionStorageValue: string;
    credentialHandling: string;
    credentialHandlingValue: string;
    summaryTitle: string;
    savedAssessments: string;
    awarenessScore: string;
    quizzesCompleted: string;
    openDashboard: string;
    continueLearning: string;
    loginTitle: string;
    signupTitle: string;
    authSubtitle: string;
    securityNote: string;
    loginTab: string;
    signupTab: string;
    quickDemoLogin: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    confirmPasswordLabel: string;
    confirmPasswordPlaceholder: string;
    submitLogin: string;
    submitSignup: string;
    errorInvalidEmail: string;
    errorPasswordLength: string;
    errorNameLength: string;
    errorPasswordMismatch: string;
    errorPasswordComplexity: string;
    statusCreated: string;
    statusSignedIn: string;
    statusSignedOut: string;
  };
}
