import { expect, test } from '@playwright/test';
import { chooseDocsTheme } from './docs-test-helpers';

test('system theme tracks the operating system while explicit choices persist', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  const html = page.locator('html');
  const theme = page.getByRole('combobox', { name: 'Theme', exact: true });
  await expect(theme).toHaveText('System');
  await expect(html).toHaveAttribute('data-om-theme', 'dark');
  await expect(html).toHaveCSS('color-scheme', 'dark');
  await chooseDocsTheme(page, 'Light');
  await expect(html).toHaveAttribute('data-om-theme', 'light');
  await page.emulateMedia({ colorScheme: 'light' });
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(html).toHaveAttribute('data-om-theme', 'light');
  await page.reload();
  await expect(theme).toHaveText('Light');
  await expect(html).toHaveAttribute('data-om-theme', 'light');
  await chooseDocsTheme(page, 'System');
  await expect(html).toHaveAttribute('data-om-theme', 'dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect(html).toHaveAttribute('data-om-theme', 'light');
  await page.reload();
  await expect(theme).toHaveText('System');
});

test('global search opens a modal from shortcut or trigger, navigates and opens the directory at the current page', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 560 });
  await page.goto('/#/command-palette');
  const trigger = page.getByRole('button', { name: 'Search documentation' });
  const searchDialog = page.getByRole('dialog', { name: 'Search documentation' });
  await page.keyboard.press('Control+k');
  await expect(searchDialog).toBeVisible();
  const search = searchDialog.getByRole('combobox', { name: 'Search documentation' });
  await expect(search).toBeFocused();
  await search.fill('timeline filters');
  await expect(searchDialog.getByRole('option', { name: 'Timeline filters', exact: true })).toBeVisible();
  await search.press('Enter');
  await expect(searchDialog).toBeHidden();
  await expect(page.locator('#page-title')).toHaveText('Timeline filters');
  const sidebar = page.locator('#docs-sidebar');
  await expect(sidebar).toBeHidden();
  await page.getByRole('button', { name: 'Toggle navigation' }).click();
  const active = sidebar.getByRole('link', { name: 'Timeline filters', exact: true });
  await expect(active).toHaveAttribute('aria-current', 'page');
  const position = await sidebar.evaluate((element) => element.scrollTop);
  expect(position).toBeGreaterThan(0);
  expect(await active.evaluate((element) => {
    const item = element.getBoundingClientRect();
    const parent = element.closest('.sidebar')!.getBoundingClientRect();
    return item.top >= parent.top - 1 && item.bottom <= parent.bottom + 1;
  })).toBe(true);
  await sidebar.getByRole('link', { name: 'Interaction monitor', exact: true }).click();
  await expect(page.locator('#page-title')).toHaveText('Interaction monitor');
  await expect(sidebar).toBeHidden();
  await trigger.click();
  await search.fill('does-not-exist-at-all');
  await expect(searchDialog.getByRole('status')).toHaveText('No pages found.');
  await page.keyboard.press('Escape');
  await expect(searchDialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('the narrow directory filters localized pages and restores focus on dismissal', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 520 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?lang=ko#/button');

  const toggle = page.locator('button[aria-controls="docs-sidebar"]');
  const directory = page.locator('#docs-sidebar');
  const filter = directory.getByRole('searchbox', { name: '문서 목록에서 찾기' });
  await toggle.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(directory.getByRole('heading', { name: '문서 목차', level: 2 })).toBeVisible();
  await expect(directory.locator('[aria-current="page"]')).toBeFocused();
  await expect(toggle.locator('svg path').first()).toHaveCSS('transition-duration', '0s');

  await filter.fill('없음12345');
  await expect(directory.getByRole('status')).toHaveText('검색 결과가 없습니다.');
  await filter.press('Escape');
  await expect(directory).toBeHidden();
  await expect(toggle).toBeFocused();

  await toggle.press('Enter');
  await expect(filter).toHaveValue('');
  await directory.getByRole('button', { name: '문서 탐색 닫기' }).press('Enter');
  await expect(toggle).toBeFocused();

  await toggle.press('Enter');
  await filter.fill('타임라인 필터');
  const result = directory.getByRole('link', { name: '타임라인 필터', exact: true });
  await expect(result).toBeVisible();
  const box = await directory.boundingBox();
  expect(box!.x).toBeGreaterThanOrEqual(0);
  expect(box!.x + box!.width).toBeLessThanOrEqual(320);
  expect(box!.y + box!.height).toBeLessThanOrEqual(521);
  await result.press('Enter');
  await expect(directory).toBeHidden();
  await expect(page.locator('#page-title')).toBeFocused();
  await expect(page).toHaveURL(/#\/timeline-filters$/);
});

test('the documentation directory remains scrollable in a short viewport', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 340 });
  await page.goto('/#/timeline-filters');
  await page.getByRole('button', { name: 'Toggle navigation' }).press('Enter');
  const directory = page.locator('#docs-sidebar');
  const active = directory.getByRole('link', { name: 'Timeline filters', exact: true });
  await expect(active).toBeFocused();
  await expect(active).toBeInViewport({ ratio: 1 });
  expect(await directory.evaluate(element => element.scrollHeight > element.clientHeight)).toBe(true);
  await expect.poll(() => page.locator('.docs-app').evaluate(element => {
    const measured = Number.parseFloat(getComputedStyle(element).getPropertyValue('--docs-sticky-inset'));
    return Math.abs(measured - element.querySelector('.docs-top')!.getBoundingClientRect().height);
  })).toBeLessThanOrEqual(1);
});

test('previous directory links stay below the sticky filter during keyboard traversal', async ({ page }) => {
  await page.setViewportSize({ width: 900, height: 560 });
  await page.goto('/#/timeline-filters');
  await page.getByRole('button', { name: 'Toggle navigation' }).press('Enter');
  const directory = page.locator('#docs-sidebar');
  await expect(directory.getByRole('link', { name: 'Timeline filters' })).toBeFocused();

  for (let index = 0; index < 12; index += 1) {
    await page.keyboard.press('Shift+Tab');
    const focused = directory.locator('a:focus');
    await expect(focused).toHaveCount(1);
    const header = await directory.locator('.docs-directory-header').boundingBox();
    const link = await focused.boundingBox();
    expect(link!.y).toBeGreaterThanOrEqual(header!.y + header!.height - 1);
  }
});

test('named package icon links use shared motion controls and fit compact translated headers', async ({ page }) => {
  await page.goto('/');
  const github = page.locator('.site-header').getByRole('link', { name: 'GitHub' });
  const npm = page.locator('.site-header').getByRole('link', { name: 'npm' });
  await expect(github).toHaveAttribute('href', 'https://github.com/Oddmash/oddmash-ui');
  await expect(npm).toHaveAttribute('href', 'https://www.npmjs.com/package/@oddmash/ui');
  await expect(github).toHaveAttribute('data-platform', 'github');
  await expect(npm).toHaveAttribute('data-platform', 'npm');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await github.hover();
  await expect(github.locator('svg')).toHaveCSS('animation-name', 'none');
  await page.setViewportSize({ width: 320, height: 780 });
  for (const locale of ['en', 'ko', 'ja', 'zh-CN']) {
    await page.evaluate((value) => localStorage.setItem('om-docs-locale', value), locale);
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    await expect(github).toBeVisible();
    await expect(npm).toBeVisible();
    expect(await page.locator('.site-header').evaluate((element) => element.scrollWidth <= element.clientWidth)).toBe(true);
  }
});

test('section landings prioritize destinations and keep additional material available', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/#/patterns');
  await expect(page.getByRole('list', { name: 'Patterns' }).getByRole('link')).toHaveCount(4);
  await page.locator('.pattern-directory a[href="#/mobile-interactions"]').click();
  await expect(page.locator('.mobile-showcase-examples [data-mobile-example]')).toHaveCount(6);
  await page.locator('.breadcrumb a').click();
  await expect(page).toHaveURL(/#\/patterns$/);

  const nav = page.getByRole('navigation', { name: 'Documentation sections' });
  await nav.getByRole('link', { name: 'Design tokens' }).click();
  const foundations = page.getByRole('list', { name: 'Foundations' });
  await expect(foundations.getByRole('link')).toHaveCount(3);
  await expect(page.getByRole('heading', { name: 'Space to breathe' })).toBeHidden();
  await page.getByText('How tokens are built', { exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Space to breathe' })).toBeVisible();

  await nav.getByRole('link', { name: 'Installation' }).click();
  await expect(page.locator('.docs-steps > li')).toHaveCount(3);
  await expect(page.getByRole('heading', { name: 'Build from GitHub' })).toBeHidden();
  await page.getByText('More setup options', { exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Build from GitHub' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('compact controls and native setup links preserve locale and theme', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  for (const [locale, galleryTitle, sectionLabel] of [
    ['en', 'Components', 'On this page'],
    ['ko', '컴포넌트', '이 페이지의 목차'],
    ['ja', 'コンポーネント', 'このページの目次'],
    ['zh-CN', '组件', '本页目录'],
  ]) {
    for (const theme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto(`/?lang=${locale}#/overview`);
      await expect(page.locator('html')).toHaveAttribute('data-om-theme', theme);
      await expect(page.getByRole('heading', { name: galleryTitle, exact: true, level: 1 })).toBeVisible();
      const filter = page.locator('.gallery-compact-filter').getByRole('combobox');
      await expect(filter).toHaveAccessibleName(/.+/);
      await filter.press('Enter');
      await expect(page.locator('.gallery-compact-filter').getByRole('listbox')).toBeVisible();
      await filter.press('Escape');
      await expect(filter).toBeFocused();

      const toggle = page.locator('button[aria-controls="docs-sidebar"]');
      await toggle.press('Enter');
      const directory = page.locator('#docs-sidebar');
      await expect(directory.locator('[aria-current="page"]')).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(directory).toBeHidden();
      await expect(toggle).toBeFocused();

      await page.goto(`/?lang=${locale}#/button`);
      await expect(page.locator('.docs-section-links').getByText(sectionLabel, { exact: true })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.body.clientWidth)).toBe(true);

      await page.locator('.docs-section-nav a[href="#/installation"]').click();
      await page.locator('.docs-disclosure summary').click();
      await expect(page.locator('.docs-disclosure a[href*="/native-frontends"]')).toHaveAttribute('href',
        `https://github.com/Oddmash/oddmash-ui/blob/main/docs/native-frontends${locale === 'en' ? '' : `.${locale}`}.md`);
    }
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator('.site-header')).toHaveCSS('max-inline-size', '1260px');
  await expect(page.locator('.page-heading p')).toHaveCSS('max-inline-size', /^[0-9.]+px$/);
  expect(await page.locator('.page-heading p').evaluate(element => getComputedStyle(element).getPropertyValue('--docs-heading-copy-measure').trim())).toBe('64ch');
});

test('documentation edges stay aligned through overflow and modal scroll lock', async ({ page, browserName }) => {
  await page.setViewportSize({ width: 1280, height: 1000 });
  await page.goto('/?lang=en#/patterns');
  if (browserName === 'chromium') {
    await page.addStyleTag({ content: '::-webkit-scrollbar { width: 16px; }' });
  }
  await expect(page.locator('html')).toHaveCSS('scrollbar-gutter', 'stable');
  const edges = () => page.evaluate(() => {
    const header = document.querySelector('.site-header .wordmark')!.getBoundingClientRect();
    const nav = document.querySelector('.docs-section-nav')!;
    const heading = document.querySelector('#page-title')!.getBoundingClientRect();
    return [header.left, nav.getBoundingClientRect().left + parseFloat(getComputedStyle(nav).paddingLeft), heading.left];
  });
  const shortEdges = await edges();
  expect(shortEdges.every(edge => Math.abs(edge - shortEdges[0]) <= 1)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollHeight <= innerHeight)).toBe(true);

  await page.locator('.docs-section-nav a[href="#/overview"]').click();
  await expect(page.getByRole('heading', { level: 1, name: 'Components' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollHeight > innerHeight)).toBe(true);
  expect(await edges()).toEqual(shortEdges);

  await page.getByRole('button', { name: 'Search documentation' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect.poll(edges).toEqual(shortEdges);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  expect(await edges()).toEqual(shortEdges);
});

test('component section navigation exposes the selected heading below the sticky header', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 760 });
  await page.goto('/?lang=en#/button');
  const sections = page.getByRole('navigation', { name: 'Component guide sections' });
  for (const name of ['Playground', 'Usage', 'Accessibility', 'API reference']) {
    await sections.getByRole('button', { name, exact: true }).press('Enter');
    const heading = page.getByRole('heading', { name, exact: true });
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport({ ratio: 1 });
    expect(await heading.evaluate(element => element.getBoundingClientRect().top >=
      document.querySelector('.docs-top')!.getBoundingClientRect().bottom - 1)).toBe(true);
  }
  await expect(page).toHaveURL(/#\/button$/);
});


test('the scrollbar fallback locks background scrolling without moving the documentation frame', async ({ page, browserName }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    const supports = CSS.supports.bind(CSS);
    CSS.supports = (condition: string, value?: string) => {
      if (condition === 'scrollbar-gutter' && value === 'stable') return false;
      return value === undefined ? supports(condition) : supports(condition, value);
    };
  });
  await page.goto('/?lang=en#/overview');
  if (browserName === 'chromium') {
    await page.addStyleTag({ content: '::-webkit-scrollbar { width: 16px; }' });
  }
  const root = page.locator('html');
  await expect(root).toHaveCSS('overflow-y', 'scroll');
  await page.evaluate(() => scrollTo(0, 400));
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(400);
  const metrics = () => page.evaluate(() => [
    scrollY,
    document.body.clientWidth,
    document.querySelector('.site-header .wordmark')!.getBoundingClientRect().left,
    document.querySelector('#page-title')!.getBoundingClientRect().left,
  ]);
  const before = await metrics();
  await page.getByRole('button', { name: 'Search documentation' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(root).toHaveCSS('overflow-y', 'hidden');
  await page.keyboard.press('PageDown');
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  expect(await metrics()).toEqual(before);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(root).toHaveCSS('overflow-y', 'scroll');
  expect(await metrics()).toEqual(before);
});


test('header Select menus stay anchored and the theme guide shows runnable React code', async ({ page }) => {
  for (const width of [320, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/?lang=en#/installation');

    for (const name of ['Language', 'Theme']) {
      const select = page.getByRole('combobox', { name, exact: true });
      await select.press('Enter');
      const list = page.getByRole('listbox', { name, exact: true });
      await expect(list).toBeVisible();
      const anchor = (await select.boundingBox())!;
      const menu = (await list.boundingBox())!;
      expect(menu.width).toBeLessThanOrEqual(anchor.width + 1);
      expect(Math.abs(menu.x - anchor.x)).toBeLessThanOrEqual(1);
      expect(menu.x + menu.width).toBeLessThanOrEqual(width);
      await select.press('Escape');
      await expect(list).toBeHidden();
      await expect(select).toBeFocused();
    }
  }
  const example = page.locator('.docs-steps li').filter({ has: page.getByRole('heading', { name: 'Choose a theme' }) });
  await expect(example.locator('pre')).toContainText("import { Select } from '@oddmash/ui/select'");
  await expect(example.locator('pre')).toContainText('root.dataset.omTheme = theme');
});
