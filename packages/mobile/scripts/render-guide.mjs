import { readFile } from 'node:fs/promises';
import { posix } from 'node:path';
import MarkdownIt from 'markdown-it';
import guideLocales from '../guide-locales/navigation.json' with { type: 'json' };

const source = new URL('../docs/', import.meta.url);
const localizedSource = new URL('../guide-locales/', import.meta.url);
const brand = new URL('../demo/design-tokens.json', import.meta.url);
const groups = [
  ['Start here', [
    ['', 'Overview', 'guide.md'],
    ['quickstart', 'Quickstart', 'quickstart.md'],
    ['composition', 'Composition recipes', 'composition.md'],
  ]],
  ['Components', [
    ['bottom-sheet', 'Bottom Sheet', 'components/bottom-sheet.md'],
    ['adaptive-dialog', 'Adaptive Dialog', 'components/adaptive-dialog.md'],
    ['swipe-action', 'Swipe Action', 'components/swipe-action.md'],
    ['pull-to-refresh', 'Pull to Refresh', 'components/pull-to-refresh.md'],
    ['action-sheet', 'Action Sheet', 'components/action-sheet.md'],
    ['bottom-navigation', 'Bottom Navigation', 'components/bottom-navigation.md'],
  ]],
  ['Evidence', [
    ['support', 'Support and limitations', 'alpha.md'],
    ['verification', 'Verification', 'alpha-verification.md'],
    ['device-tests', 'Device verification', 'device-verification.md'],
    ['browser-tests', 'Browser test instructions', 'browser-verification.md'],
    ['native-parity', 'Native behavior', 'native-interaction-parity.md'],
  ]],
];

export const guidePages = groups.flatMap(([, pages]) => pages);
const paths = new Map(guidePages.map(([slug, , path]) => [path, slug]));
const english = {
  language: 'English', sections: groups.map(([label]) => label),
  skip: 'Skip to content', site: 'Site navigation', documentation: 'Documentation',
  demos: 'Live demos', markdown: 'View Markdown source', pages: 'Documentation pages',
  code: 'Code example', table: 'Reference table', props: 'Props', english: 'English', titles: {},
  copyCode: 'Copy code', copied: 'Copied', copyError: 'Select the code to copy it',
};
const localeLabels = { en: english, ...guideLocales };
const hasTranslation = (slug, locale) => Object.hasOwn(localeLabels[locale].titles, slug);
const guideHref = (prefix, slug, locale = 'en') =>
  `${prefix}guide/${hasTranslation(slug, locale) ? `${locale}/` : ''}${slug ? `${slug}/` : ''}`;
const sourcePath = (path, locale) => locale === 'en' ? path : `i18n/${locale}/${path}`;
export const localizedGuidePages = Object.entries(guideLocales).flatMap(([locale, labels]) =>
  guidePages.filter(([slug]) => hasTranslation(slug, locale))
    .map(([slug, , path]) => ({ locale, slug, title: labels.titles[slug], path, translatedPath: sourcePath(path, locale) })),
);

const md = new MarkdownIt({ html: false });
const escape = md.utils.escapeHtml;

md.renderer.rules.link_open = (tokens, index, options, env, self) => {
  const token = tokens[index];
  const href = token.attrGet('href');
  const local = href?.match(/^([^:#?]+\.md)(#[^?]*)?$/);
  if (local && !local[1].startsWith('/')) {
    const path = posix.normalize(posix.join(posix.dirname(env.path), local[1]));
    const slug = paths.get(path);
    const fallback = path.startsWith('../')
      ? `https://github.com/Oddmash/oddmash-ui/blob/main/packages/mobile/${path.slice(3)}`
      : `${env.prefix}docs/${path}`;
    token.attrSet('href', `${slug === undefined ? fallback : guideHref(env.prefix, slug, env.locale)}${local[2] ?? ''}`);
  }
  return self.renderToken(tokens, index, options);
};
md.renderer.rules.heading_open = (tokens, index, options, env, self) => {
  const token = tokens[index];
  const title = tokens[index + 1].content;
  const base = title === env.labels.props ? 'props' : title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';
  const count = (env.headings.get(base) ?? 0) + 1;
  env.headings.set(base, count);
  token.attrSet('id', count === 1 ? base : `${base}-${count}`);
  return self.renderToken(tokens, index, options);
};
const fence = md.renderer.rules.fence;
md.renderer.rules.fence = (tokens, index, options, env, self) =>
  `<div class="code-frame"><div class="scroll-code" tabindex="0" role="region" aria-label="${escape(env.labels.code)}">${fence(tokens, index, options, env, self)}</div></div>\n`;
md.renderer.rules.table_open = (_tokens, _index, _options, env) =>
  `<div class="scroll-table" tabindex="0" role="region" aria-label="${escape(env.labels.table)}"><table>\n`;
md.renderer.rules.table_close = () => '</table></div>\n';

export async function readGuideSource(path, locale = 'en', { raw = false } = {}) {
  const canonical = await readFile(new URL(path, source), 'utf8');
  if (locale === 'en') return canonical;
  const translation = await readFile(new URL(`${locale}/${path}`, localizedSource), 'utf8');
  const content = raw ? translation.replace(/\]\(([^#():]+\.md)(#[^)]*)?\)/g, (link, relative, anchor = '') => {
    if (relative.startsWith('/')) return link;
    const target = posix.normalize(posix.join(posix.dirname(path), relative));
    const slug = paths.get(target);
    const targetLocale = slug !== undefined && hasTranslation(slug, locale) ? locale : 'en';
    return `](${posix.relative(posix.dirname(sourcePath(path, locale)), sourcePath(target, targetLocale))}${anchor})`;
  }) : translation;
  const examples = md.parse(canonical, {}).filter(token => token.type === 'fence');
  let index = 0;
  const markdown = content.replace(/^<!-- example -->$/gm, () => {
    const example = examples[index++];
    if (!example) throw new Error(`Extra example marker in ${locale}/${path}`);
    return `\`\`\`${example.info}\n${example.content}\`\`\``;
  });
  if (index !== examples.length) throw new Error(`Missing example marker in ${locale}/${path}`);
  return markdown;
}

export const renderGuide = async (slug, { locale = 'en', localized = false } = {}) => {
  const page = guidePages.find(([key]) => key === slug);
  if (!page) return null;
  const [, englishTitle, path] = page;
  const labels = localeLabels[locale];
  const title = labels.titles[slug] ?? englishTitle;
  const prefix = locale === 'en' ? (slug ? '../../' : '../') : '../../../';
  const [markdown, tokensText] = await Promise.all([readGuideSource(path, locale), readFile(brand, 'utf8')]);
  const content = md.render(markdown, { path, prefix, locale, labels, headings: new Map() });
  const tokens = JSON.parse(tokensText);
  const theme = ['canvas', 'paper', 'ink', 'muted', 'line', 'accent', 'focus', 'focus-width', 'focus-offset', 'code']
    .map((name) => `--guide-${name}:${tokens[name]}`).join(';');
  const links = groups.map(([, items], index) => `<div><h2>${escape(labels.sections[index])}</h2><ul>${items.map(([key, name]) => {
    const translated = labels.titles[key];
    const label = translated ?? (locale === 'en' ? name : `${name} (${labels.english})`);
    return `<li><a href="${guideHref(prefix, key, locale)}"${key === slug ? ' aria-current="page"' : ''}>${escape(label)}</a></li>`;
  }).join('')}</ul></div>`).join('');
  const documentationHref = locale === 'en' ? guideHref(prefix, '') : `${prefix}../?lang=${locale}#/mobile-interactions`;
  const alternates = localized && Object.keys(guideLocales).some(language => hasTranslation(slug, language))
    ? Object.entries(localeLabels).filter(([language]) => language === 'en' || hasTranslation(slug, language)).map(([language, item]) =>
      `<a href="${guideHref(prefix, slug, language)}" hreflang="${language}" lang="${language}"${language === locale ? ' aria-current="page"' : ''}>${escape(item.language)}</a>`,
    ).join(' ')
    : '';
  return `<!doctype html>
<html lang="${locale}" style="${escape(theme)}" data-copy-code="${escape(labels.copyCode)}" data-copied="${escape(labels.copied)}" data-copy-error="${escape(labels.copyError)}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escape(title)}${locale === 'en' ? ' for the Oddmash UI React library.' : ' · Oddmash UI Mobile interactions'}">
  <title>${escape(title)} · Oddmash UI Mobile interactions</title>
  <link rel="stylesheet" href="${prefix}guide.css">
  <script src="${prefix}guide.js" defer></script>
</head>
<body>
  <a class="skip" href="#article">${escape(labels.skip)}</a>
  <header><div class="shell top"><a class="wordmark" href="${prefix}">Oddmash <strong>Mobile</strong></a>
    <nav aria-label="${escape(labels.site)}"><a href="${documentationHref}">${escape(labels.documentation)}</a><a href="${prefix}#components">${escape(labels.demos)}</a></nav>
  </div></header>
  <div class="shell layout">
    <main id="article" tabindex="-1">${content}
      <footer><a href="${prefix}docs/${sourcePath(path, locale)}">${escape(labels.markdown)}</a>${alternates ? ` <span>${alternates}</span>` : ''}</footer>
    </main>
    <nav class="guide-nav" aria-label="${escape(labels.pages)}">${links}</nav>
  </div>
</body>
</html>`;
};
