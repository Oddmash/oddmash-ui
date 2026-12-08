import { expect, it } from 'vitest';
import { matchesDocumentationQuery } from '../demo/docs-search';

it('matches normalized localized names and route aliases', () => {
  const terms = ['timeline-filters', 'Timeline filters', '타임라인 필터', 'Patterns'];
  expect(matchesDocumentationQuery('타임라인 필터'.normalize('NFD'), terms, 'ko')).toBe(true);
  expect(matchesDocumentationQuery('TIMELINE-filters', terms, 'en')).toBe(true);
  expect(matchesDocumentationQuery('　ＦＩＬＴＥＲＳ patterns  ', terms, 'ja')).toBe(true);
});

it('requires every query term and accepts an empty query', () => {
  const terms = ['bottom-sheet', 'Bottom Sheet', 'Mobile interactions'];
  expect(matchesDocumentationQuery('mobile bottom', terms, 'en')).toBe(true);
  expect(matchesDocumentationQuery('bottom slider', terms, 'en')).toBe(false);
  expect(matchesDocumentationQuery('   ', terms, 'en')).toBe(true);
});

it('normalizes route syntax without creating matches across field boundaries', () => {
  expect(matchesDocumentationQuery('#/date_range-picker/', ['Date Range Picker'], 'en')).toBe(true);
  expect(matchesDocumentationQuery('  mobile / bottom  ', ['bottom-sheet', 'Mobile interactions'], 'en')).toBe(true);
  expect(matchesDocumentationQuery('sheetmobile', ['bottom-sheet', 'Mobile interactions'], 'en')).toBe(false);
  expect(matchesDocumentationQuery('#///', ['Any item'], 'en')).toBe(false);
});
