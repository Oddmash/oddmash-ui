import { cp, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { guidePages, renderGuide } from '../packages/mobile/scripts/render-guide.mjs';

const mobile = new URL('../packages/mobile/', import.meta.url);
const output = new URL('../demo-dist/mobile/', import.meta.url);
const publicSite = new URL('https://oddmash.github.io/oddmash-ui/mobile/');

await build({
  root: fileURLToPath(mobile),
  configFile: fileURLToPath(new URL('vite.config.mjs', mobile)),
  base: './',
  resolve: { dedupe: ['react', 'react-dom'] },
  build: { outDir: fileURLToPath(output), emptyOutDir: true },
});

await cp(new URL('docs/', mobile), new URL('docs/', output), { recursive: true });
await Promise.all(guidePages.map(async ([slug]) => {
  const page = new URL(`guide/${slug ? slug + '/' : ''}`, output);
  await mkdir(page, { recursive: true });
  await writeFile(new URL('index.html', page), await renderGuide(slug));
}));

const index = [
  '# Oddmash Mobile',
  '',
  '> Experimental, independently installable React primitives for mobile interactions.',
  '',
  `- [Live examples](${publicSite})`,
  ...guidePages.map(([, title, path]) => `- [${title}](${new URL('docs/' + path, publicSite)})`),
  '',
];
await writeFile(new URL('llms.txt', output), index.join('\n'));
