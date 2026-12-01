import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
const result = await build({ stdin: { contents: "export { Button } from '@oddmash/ui';", resolveDir: process.cwd() }, bundle: true, write: false, format: 'esm', minify: true, external: ['react', 'react-dom', 'react/jsx-runtime'], metafile: true });
const bytes = result.outputFiles[0].contents;
const included = Object.values(result.metafile.outputs).flatMap((output) => Object.entries(output.inputs).filter(([, value]) => value.bytesInOutput > 0).map(([name]) => name));
if (included.some((name) => name.includes('@radix-ui'))) throw new Error('Button-only bundle includes Radix');
if (bytes.length > 2000) throw new Error(`Button-only bundle exceeds 2 kB: ${bytes.length}`);
console.log(JSON.stringify({ buttonBytes: bytes.length, buttonGzipBytes: gzipSync(bytes).length, radixIncluded: false }));

const root = await import('@oddmash/ui');
const subpath = await import('@oddmash/ui/toggle-group');
if (!root.ToggleGroup || !root.ToggleGroupItem ||
    root.ToggleGroup !== subpath.ToggleGroup || root.ToggleGroupItem !== subpath.ToggleGroupItem) {
  throw new Error('ToggleGroup exports are missing or differ across package entry points');
}

const mobileEntries = [
  ['BottomSheet', await import('@oddmash/ui/bottom-sheet')],
  ['AdaptiveDialog', await import('@oddmash/ui/adaptive-dialog')],
  ['SwipeAction', await import('@oddmash/ui/swipe-action')],
  ['PullToRefresh', await import('@oddmash/ui/pull-to-refresh')],
  ['ActionSheet', await import('@oddmash/ui/action-sheet')],
  ['BottomNavigation', await import('@oddmash/ui/bottom-navigation')],
] as const;
for (const [name, entry] of mobileEntries) {
  if (!(name in entry) || (entry as Record<string, unknown>)[name] !== root[name]) {
    throw new Error(`Mobile component export differs across package entry points: ${name}`);
  }
}
const styles = await readFile(new URL('../dist/styles.css', import.meta.url), 'utf8');
for (const selector of ['.om-overlay', '.om-sheet', '.om-swipe', '.om-refresh', '.om-action-sheet', '.om-bottom-nav']) {
  if (!styles.includes(selector)) throw new Error(`Missing unified Mobile stylesheet selector: ${selector}`);
}
