import { expect, it } from 'vitest';
import { matchesDirectoryQuery } from '../demo/docs-directory';

it('matches normalized localized names and route aliases', () => {
  const terms = ['timeline-filters', 'Timeline filters', '타임라인 필터', 'Patterns'];
  expect(matchesDirectoryQuery('타임라인 필터'.normalize('NFD'), terms, 'ko')).toBe(true);
  expect(matchesDirectoryQuery('TIMELINE-filters', terms, 'en')).toBe(true);
  expect(matchesDirectoryQuery('　ＦＩＬＴＥＲＳ patterns  ', terms, 'ja')).toBe(true);
});

it('requires every query term and accepts an empty query', () => {
  const terms = ['bottom-sheet', 'Bottom Sheet', 'Mobile interactions'];
  expect(matchesDirectoryQuery('mobile bottom', terms, 'en')).toBe(true);
  expect(matchesDirectoryQuery('bottom slider', terms, 'en')).toBe(false);
  expect(matchesDirectoryQuery('   ', terms, 'en')).toBe(true);
});
