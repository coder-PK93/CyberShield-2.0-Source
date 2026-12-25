import test from 'node:test';
import assert from 'node:assert/strict';
import { en } from './translations/en';
import { hi } from './translations/hi';
import { kn } from './translations/kn';
import { ta } from './translations/ta';
import { te } from './translations/te';
import { mr } from './translations/mr';
import { formatTemplate, resolveLanguage, SUPPORTED_LANGUAGES } from './types';

function collectLeaves(obj: unknown, prefix = ''): Array<[string, string]> {
  const entries: Array<[string, string]> = [];
  if (typeof obj === 'string') {
    entries.push([prefix, obj]);
  } else if (Array.isArray(obj)) {
    obj.forEach((item, idx) => {
      entries.push(...collectLeaves(item, `${prefix}[${idx}]`));
    });
  } else if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      entries.push(...collectLeaves(v, prefix ? `${prefix}.${k}` : k));
    }
  }
  return entries;
}

function extractPlaceholders(str: string): string[] {
  return Array.from(str.matchAll(/\{(\w+)\}/g), (m) => m[1]).sort();
}

test('resolveLanguage returns valid codes and falls back to en', () => {
  assert.equal(resolveLanguage('en'), 'en');
  assert.equal(resolveLanguage('hi'), 'hi');
  assert.equal(resolveLanguage('kn'), 'kn');
  assert.equal(resolveLanguage('ta'), 'ta');
  assert.equal(resolveLanguage('te'), 'te');
  assert.equal(resolveLanguage('mr'), 'mr');
  assert.equal(resolveLanguage('fr'), 'en');
  assert.equal(resolveLanguage(null), 'en');
  assert.equal(resolveLanguage(undefined), 'en');
});

test('formatTemplate replaces placeholders cleanly', () => {
  assert.equal(formatTemplate('{done}/{total} quizzes completed', { done: 2, total: 5 }), '2/5 quizzes completed');
  assert.equal(formatTemplate('Score {score}/{max}', { score: 85, max: 100 }), 'Score 85/100');
});

test('all supported languages have complete non-empty keys and matching placeholders', () => {
  const locales = { en, hi, kn, ta, te, mr };
  assert.equal(SUPPORTED_LANGUAGES.length, 6);

  const enLeaves = collectLeaves(en);
  const enMap = new Map(enLeaves);

  for (const lang of ['hi', 'kn', 'ta', 'te', 'mr'] as const) {
    const targetLeaves = collectLeaves(locales[lang]);
    const targetMap = new Map(targetLeaves);

    assert.equal(
      targetLeaves.length,
      enLeaves.length,
      `Locale "${lang}" key count (${targetLeaves.length}) must match English (${enLeaves.length})`
    );

    for (const [key, enValue] of enMap.entries()) {
      const localized = targetMap.get(key);
      assert.equal(typeof localized, 'string', `Missing key "${key}" in locale "${lang}"`);
      assert.ok(localized && localized.trim().length > 0, `Empty translation for "${key}" in "${lang}"`);
      assert.deepEqual(
        extractPlaceholders(localized!),
        extractPlaceholders(enValue),
        `Placeholder mismatch for "${key}" in "${lang}"`
      );
    }
  }
});

test('script sanity: no Devanagari characters leak into Kannada, Tamil, or Telugu dictionaries', () => {
  const knText = collectLeaves(kn).map(([, v]) => v).join('\n');
  const taText = collectLeaves(ta).map(([, v]) => v).join('\n');
  const teText = collectLeaves(te).map(([, v]) => v).join('\n');
  assert.equal(/[\u0900-\u097F]/.test(knText), false, 'Kannada dictionary must not contain Devanagari characters');
  assert.equal(/[\u0900-\u097F]/.test(taText), false, 'Tamil dictionary must not contain Devanagari characters');
  assert.equal(/[\u0900-\u097F]/.test(teText), false, 'Telugu dictionary must not contain Devanagari characters');
});
