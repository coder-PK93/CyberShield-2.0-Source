import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzePhishingMessage,
  analyzeQrPayload,
  analyzeUrl,
  buildScoreCalculation,
  computeRiskHistoryStats,
  computeRiskLevel,
  normalizeReport,
} from './riskAssessmentEngine';
import type { AnalysisReport } from '../types/security';

describe('Risk Assessment & Percentage Analysis Engine', () => {
  it('classifies exact 0-30 LOW, 31-60 MEDIUM, 61-100 HIGH, and null UNDETERMINED thresholds', () => {
    assert.equal(computeRiskLevel(0), 'LOW');
    assert.equal(computeRiskLevel(30), 'LOW');
    assert.equal(computeRiskLevel(31), 'MEDIUM');
    assert.equal(computeRiskLevel(60), 'MEDIUM');
    assert.equal(computeRiskLevel(61), 'HIGH');
    assert.equal(computeRiskLevel(85), 'HIGH');
    assert.equal(computeRiskLevel(100), 'HIGH');
    assert.equal(computeRiskLevel(null), 'UNDETERMINED');
    assert.equal(computeRiskLevel(Number.NaN), 'UNDETERMINED');
  });

  it('produces deterministic identical percentages for the same input', () => {
    const url = 'http://sbi-kyc-update-alert.xyz/login?redirect=http://evil.example';
    const first = analyzeUrl({ url });
    const second = analyzeUrl({ url });

    assert.equal(first.riskPercentage, second.riskPercentage);
    assert.equal(first.riskLevel, second.riskLevel);
    assert.equal(first.totalScore, second.totalScore);
    assert.equal(first.scoreCalculationExplanation, second.scoreCalculationExplanation);
  });

  it('flags phishing lookalike URL as HIGH and official portal as LOW with verification caveat', () => {
    const bad = analyzeUrl({
      url: 'http://sbi-kyc-update-alert.xyz/verify-login?redirect=https://other.example',
    });
    assert.equal(bad.riskLevel, 'HIGH');
    assert.ok(bad.riskPercentage !== null && bad.riskPercentage >= 61);
    assert.ok(bad.indicators.length >= 2);
    assert.equal(bad.analysisType, 'heuristic');
    assert.ok(bad.scoreCalculationExplanation && bad.scoreCalculationExplanation.includes('='));

    const official = analyzeUrl({ url: 'https://cybercrime.gov.in/' });
    assert.equal(official.riskLevel, 'LOW');
    assert.equal(official.riskPercentage, 0);
    assert.ok(official.limitations.length > 0);
    assert.ok(
      official.reasonsSummary.some((r) => /not a guarantee|does not prove|still verify/i.test(r)) ||
        official.recommendations.some((r) => /verify|source|safe/i.test(r))
    );
  });

  it('returns UNDETERMINED with null percentage for incomplete inputs across scanners', () => {
    const incompleteUrl = analyzeUrl({ url: 'ab' });
    assert.equal(incompleteUrl.riskLevel, 'UNDETERMINED');
    assert.equal(incompleteUrl.riskPercentage, null);

    const incompleteQr = analyzeQrPayload({
      decodedText: '  ',
      fileName: 'blank.png',
      fileSizeBytes: 100,
    });
    assert.equal(incompleteQr.riskLevel, 'UNDETERMINED');
    assert.equal(incompleteQr.riskPercentage, null);

    const incompleteMsg = analyzePhishingMessage({
      messageText: 'hi',
      channel: 'sms',
    });
    assert.equal(incompleteMsg.riskLevel, 'UNDETERMINED');
    assert.equal(incompleteMsg.riskPercentage, null);
  });

  it('scores QR UPI refund trap elevated and official QR low', () => {
    const upiTrap = analyzeQrPayload({
      decodedText: 'upi://pay?pa=refund-helpdesk@okaxis&pn=RefundDesk&am=4500&cu=INR',
      fileName: 'refund.png',
      fileSizeBytes: 2048,
    });
    assert.ok(upiTrap.riskPercentage !== null && upiTrap.riskPercentage >= 31);
    assert.ok(['MEDIUM', 'HIGH'].includes(upiTrap.riskLevel));

    const safeQr = analyzeQrPayload({
      decodedText: 'https://cybercrime.gov.in/',
      fileName: 'portal.png',
      fileSizeBytes: 2048,
    });
    assert.equal(safeQr.riskLevel, 'LOW');
    assert.equal(safeQr.riskPercentage, 0);
  });

  it('scores phishing SMS with urgency and shortened link as HIGH', () => {
    const sms = analyzePhishingMessage({
      channel: 'sms',
      senderInfo: 'VM-SBIALT',
      messageText:
        'URGENT: Your bank account KYC is suspended today. Verify your OTP immediately at http://bit.ly/sbi-kyc-fix or account blocked.',
    });
    assert.ok(sms.riskPercentage !== null && sms.riskPercentage >= 61);
    assert.equal(sms.riskLevel, 'HIGH');
  });

  it('explains score sum and cap in buildScoreCalculation', () => {
    const text = buildScoreCalculation(
      [
        {
          id: '1',
          ruleCode: 'URL-01',
          ruleName: 'HTTP',
          category: 'url',
          explanation: 'Unencrypted',
          severity: 'MEDIUM',
          severityWeight: 20,
          recommendation: 'Use HTTPS',
        },
        {
          id: '2',
          ruleCode: 'URL-08',
          ruleName: 'Brand Spoof',
          category: 'url',
          explanation: 'Lookalike',
          severity: 'HIGH',
          severityWeight: 95,
          recommendation: 'Avoid',
        },
      ],
      100
    );
    assert.ok(text.includes('20'));
    assert.ok(text.includes('95'));
    assert.ok(text.includes('100%'));
  });

  it('normalizes legacy CRITICAL reports to HIGH and computes history stats accurately', () => {
    const legacy = {
      id: 'legacy-1',
      category: 'url',
      categoryLabel: 'URL',
      createdAt: new Date().toISOString(),
      title: 'Legacy Critical',
      sanitizedPreview: 'http://example.invalid',
      totalScore: 88,
      maxPossibleScore: 100,
      riskLevel: 'CRITICAL',
      riskBasisLabel: 'Legacy',
      indicators: [],
      reasonsSummary: [],
      recommendations: [],
      limitations: [],
    } as unknown as AnalysisReport;

    const normalized = normalizeReport(legacy);
    assert.equal(normalized.riskLevel, 'HIGH');
    assert.equal(normalized.riskPercentage, 88);

    const low = analyzeUrl({ url: 'https://cybercrime.gov.in/' }); // 0
    const undetermined = analyzeUrl({ url: 'a' }); // null
    const stats = computeRiskHistoryStats([normalized, low, undetermined]);

    assert.equal(stats.totalAnalyses, 3);
    assert.equal(stats.highCount, 1);
    assert.equal(stats.lowCount, 1);
    assert.equal(stats.mediumCount, 0);
    assert.equal(stats.undeterminedCount, 1);
    // Average excludes null: (88 + 0) / 2 = 44
    assert.equal(stats.averageRiskScore, 44);
  });
});
