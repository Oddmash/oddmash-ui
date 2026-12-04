import { cp, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { guidePages, localizedGuidePages, readGuideSource, renderGuide } from '../packages/mobile/scripts/render-guide.mjs';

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
const writeGuide = async (slug, locale = 'en') => {
  const localePath = locale === 'en' ? '' : `${locale}/`;
  const page = new URL(`guide/${localePath}${slug ? `${slug}/` : ''}`, output);
  await mkdir(page, { recursive: true });
  await writeFile(new URL('index.html', page), await renderGuide(slug, { locale, localized: true }));
};
await Promise.all([
  ...guidePages.map(([slug]) => writeGuide(slug)),
  ...localizedGuidePages.map(async ({ slug, locale, path, translatedPath }) => {
    const markdownUrl = new URL(`docs/${translatedPath}`, output);
    await mkdir(new URL('.', markdownUrl), { recursive: true });
    await Promise.all([
      writeGuide(slug, locale),
      writeFile(markdownUrl, await readGuideSource(path, locale, { raw: true })),
    ]);
  }),
]);

const index = [
  '# Oddmash UI Mobile interactions',
  '',
  '> Experimental, React primitives in @oddmash/ui for mobile interactions.',
  '',
  `- [Live examples](${publicSite})`,
  ...guidePages.map(([, title, path]) => `- [${title}](${new URL('docs/' + path, publicSite)})`),
  ...localizedGuidePages.map(({ locale, title, translatedPath }) =>
    `- [${title} (${locale})](${new URL('docs/' + translatedPath, publicSite)})`),
  '',
];
await writeFile(new URL('llms.txt', output), index.join('\n'));
