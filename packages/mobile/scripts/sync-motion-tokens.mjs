import { readFile, writeFile } from 'node:fs/promises';

const tokens = JSON.parse(await readFile(new URL('../tokens/motion.json', import.meta.url), 'utf8'));
const stylesheet = new URL('../src/styles.css', import.meta.url);
const current = await readFile(stylesheet, 'utf8');
const start = '/* Generated mobile motion tokens: start */';
const end = '/* Generated mobile motion tokens: end */';
const block = [start, ':where(.om-overlay, .om-bottom-nav) {',
  ...Object.entries(tokens).map(([name, value]) => `  --om-mobile-motion-${name}: ${value};`),
  '}', end].join('\n');
const startIndex = current.indexOf(start);
const endIndex = current.indexOf(end);
if (startIndex < 0 || endIndex < startIndex) throw new Error('Missing mobile motion token markers');
const expected = current.slice(0, startIndex) + block + current.slice(endIndex + end.length);
if (current !== expected) {
  if (process.argv.includes('--write')) await writeFile(stylesheet, expected);
  else throw new Error('Mobile motion tokens are stale. Run node scripts/sync-motion-tokens.mjs --write.');
}
