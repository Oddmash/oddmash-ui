import { expect, test } from '@playwright/test';

const locales = {
  en: { guide: 'Bottom Sheet', paragraph: 'Use a resizable modal panel', props: 'Props', markdown: 'View Markdown source', copyCode: 'Copy code' },
  ko: { guide: '바텀 시트', paragraph: '목록 필터나 짧은 양식', props: '속성', markdown: 'Markdown 원문 보기', copyCode: '코드 복사' },
  ja: { guide: 'ボトムシート', paragraph: '一覧の絞り込みや短いフォーム', props: 'プロパティ', markdown: 'Markdown の原文を表示', copyCode: 'コードをコピー' },
  'zh-CN': { guide: '底部面板', paragraph: '使用可调整高度的模态面板', props: '属性', markdown: '查看 Markdown 源文档', copyCode: '复制代码' },
} as const;

for (const [locale, copy] of Object.entries(locales)) {
  test(`Mobile component guides preserve the ${locale} locale`, async ({ page, request }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(`/?lang=${locale}#/mobile-interactions`);
    const guides = page.locator('#mobile-guides + ul a');
    await expect(guides).toHaveCount(6);
    const guideBase = `/mobile/guide/${locale === 'en' ? '' : locale + '/'}`;
    for (const guide of await guides.all()) {
      const href = await guide.getAttribute('href');
      expect(href).toMatch(new RegExp(`^\\.${guideBase}[a-z-]+/$`));
      const result = await request.get(href!);
      expect(result.ok()).toBe(true);
      expect(await result.text()).toContain(`<html lang="${locale}"`);
    }
    await page.getByRole('link', { name: copy.guide, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${guideBase}bottom-sheet/$`));
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    await expect(page.getByRole('heading', { name: copy.guide, exact: true })).toBeVisible();
    await expect(page.getByText(copy.paragraph, { exact: false })).toBeVisible();
    await expect(page.locator('#props')).toHaveText(copy.props);
    await expect(page.locator('pre code').first()).toContainText("from '@oddmash/mobile-interactions/bottom-sheet'");
    await expect(page.getByRole('button', { name: copy.copyCode })).toBeVisible();
    await expect(page.locator('[hreflang]')).toHaveCount(4);
    expect(await page.locator('body').evaluate(element => element.scrollWidth)).toBeLessThanOrEqual(320);

    const raw = await page.getByRole('link', { name: copy.markdown }).getAttribute('href');
    const markdownResponse = await request.get(new URL(raw!, page.url()).href);
    expect(markdownResponse.ok()).toBe(true);
    const markdown = await markdownResponse.text();
    expect(markdown).toContain(copy.paragraph);
    expect(markdown).toContain("from '@oddmash/mobile-interactions/bottom-sheet'");
    expect(markdown).not.toContain('<!-- example -->');

    const adaptive = await page.locator('.guide-nav a[href$="/adaptive-dialog/"]').getAttribute('href');
    await page.goto(new URL(adaptive!, page.url()).href);
    await page.locator('main a[href$="bottom-sheet/#props"]').click();
    await expect(page).toHaveURL(new RegExp(`${guideBase}bottom-sheet/#props$`));
    await expect(page.locator('#props')).toHaveText(copy.props);
  });
}

test('the Mobile workspace still opens its live examples and Markdown index', async ({ page, request }) => {
  await page.goto('/?lang=ko#/mobile-interactions');
  await expect(page.getByRole('heading', { name: '모바일 인터랙션' })).toBeVisible();
  for (const route of ['support', 'device-tests']) {
    const link = page.locator(`a[href="./mobile/guide/ko/${route}/"]`);
    await expect(link).toBeVisible();
    const response = await request.get((await link.getAttribute('href'))!);
    expect(response.ok()).toBe(true);
    expect(await response.text()).toContain('<html lang="ko"');
  }
  await page.getByRole('link', { name: 'Mobile 예제 6개 실행하기' }).click();
  await expect(page.locator('#components')).toBeVisible();
  for (const title of ['Bottom Sheet', 'Adaptive Dialog', 'Swipe Action', 'Pull to Refresh', 'Action Sheet', 'Bottom Navigation']) {
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
  }
  const index = await request.get('/mobile/llms.txt');
  expect(index.ok()).toBe(true);
  const markdown = await index.text();
  for (const locale of ['', 'i18n/ko/', 'i18n/ja/', 'i18n/zh-CN/']) {
    expect(markdown).toContain(`oddmash-ui/mobile/docs/${locale}components/bottom-sheet.md`);
  }
});

test('all six Mobile examples run in the integrated documentation', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' });
  await page.goto('/#/mobile-interactions');
  await expect(page.locator('[data-mobile-example]')).toHaveCount(6);
  const sheet = page.getByRole('button', { name: 'Open filters' });
  await sheet.click();
  await expect(page.getByRole('dialog', { name: 'Filters' })).toBeVisible();
  await page.getByRole('button', { name: 'Apply filters' }).click();
  await expect(sheet).toBeFocused();
  const profile = page.getByRole('button', { name: 'Edit profile' });
  await profile.click();
  await expect(page.getByRole('dialog', { name: 'Edit profile' })).toBeVisible();
  await page.getByRole('button', { name: 'Done', exact: true }).click();
  await expect(profile).toBeFocused();
  const swipe = page.locator('[data-mobile-example="swipe-action"]');
  await swipe.getByRole('button', { name: 'Show actions' }).click();
  await swipe.getByRole('button', { name: 'Archive' }).click();
  await expect(swipe.getByText('Message archived')).toBeVisible();
  const action = page.locator('[data-mobile-example="action-sheet"]');
  await action.getByRole('button', { name: 'Choose action' }).click();
  await page.getByRole('dialog', { name: 'Choose action' }).getByRole('button', { name: 'Share' }).click();
  await expect(action.getByRole('status')).toHaveText('Share');
  const refresh = page.locator('[data-mobile-example="pull-to-refresh"]');
  await refresh.getByRole('button', { name: 'Refresh' }).click();
  await expect(refresh.getByText('Revision 1')).toBeVisible();
  const nav = page.locator('[data-mobile-example="bottom-navigation"]');
  await nav.getByRole('link', { name: 'Projects' }).click();
  await expect(nav.getByRole('link', { name: 'Projects' })).toHaveAttribute('aria-current', 'page');
  await expect(page).toHaveURL(/#\/mobile-interactions$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
