import { expect, test } from '@playwright/test';
import { chooseDocsTheme } from './docs-test-helpers';

test('guide tabs preserve the same live switch and hide the inactive panel', async ({ page }) => {
  await page.goto('/?lang=en#/switch');
  const tabs = page.getByRole('tablist', { name: 'Playground' });
  const previewTab = tabs.getByRole('tab', { name: 'Preview' });
  const codeTab = tabs.getByRole('tab', { name: 'Code' });
  const preview = page.getByRole('tabpanel', { name: 'Preview' });
  const toggle = preview.getByRole('switch', { name: 'Capture interactions' });
  await expect(previewTab).toHaveAttribute('aria-selected', 'true');
  await expect(toggle).toBeChecked();
  await toggle.press('Space');
  await expect(toggle).not.toBeChecked();
  const original = await toggle.elementHandle();

  await previewTab.press('ArrowRight');
  await expect(codeTab).toBeFocused();
  await expect(codeTab).toHaveAttribute('aria-selected', 'true');
  await expect(preview).toHaveCount(0);
  await expect(page.getByRole('switch', { name: 'Capture interactions' })).toHaveCount(0);
  await expect(page.getByRole('tabpanel', { name: 'Code' }).getByRole('region', { name: 'Example.tsx code' }))
    .toContainText('<Switch defaultChecked />');

  await codeTab.press('ArrowLeft');
  await expect(previewTab).toBeFocused();
  await expect(previewTab).toHaveAttribute('aria-selected', 'true');
  await expect(toggle).not.toBeChecked();
  expect(await toggle.evaluate((element, initial) => element === initial, original)).toBe(true);
  await toggle.click();
  await expect(toggle).toBeChecked();
});

for (const width of [320, 1100]) {
  test(`guide contents tracks and focuses real destinations at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/?lang=en#/table-of-contents');
    await chooseDocsTheme(page, width === 320 ? 'Dark' : 'Light');
    const preview = page.getByRole('tabpanel', { name: 'Preview' });
    const nav = preview.getByRole('navigation', { name: 'On this page' });
    const disclosure = nav.getByRole('button', { name: 'Browse sections' });
    if (width === 320) await disclosure.press('Enter');
    const setup = nav.getByRole('link', { name: 'Installation' });
    const usage = nav.getByRole('link', { name: 'Usage guide' });
    await expect(setup).toHaveAttribute('aria-current', 'location');
    await usage.press('Enter');
    const nextHeading = preview.getByRole('heading', { level: 3, name: 'Usage guide' });
    const article = preview.locator('article');
    await expect(nextHeading).toBeFocused();
    await expect(nextHeading).toBeInViewport();
    await expect.poll(() => article.evaluate(element => element.scrollTop)).toBeGreaterThan(0);
    await expect(page).toHaveURL(/#\/table-of-contents$/);
    if (width === 320) {
      await expect(disclosure).toHaveAttribute('aria-expanded', 'false');
      await disclosure.press('Enter');
    }
    await expect(usage).toHaveAttribute('aria-current', 'location');
    await article.evaluate(element => { element.scrollTop = 0; });
    await expect(setup).toHaveAttribute('aria-current', 'location');
    await expect(article).toHaveCSS('overscroll-behavior', 'contain');
    await page.getByRole('tab', { name: 'Code', exact: true }).click();
    await expect(page.getByRole('tabpanel', { name: 'Code' }))
      .toContainText("overscrollBehavior: 'contain'");
  });
}

test('guide loading shapes remain visible with reduced motion and after reading code', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?lang=en#/skeleton');
  const preview = page.getByRole('tabpanel', { name: 'Preview' });
  const shapes = preview.locator('.om-skeleton');
  await expect(preview.getByRole('status')).toHaveCount(0);
  await expect(preview.getByText('Loading placeholder')).toBeVisible();
  await expect(shapes).toHaveCount(3);
  await expect(shapes.first()).toBeVisible();
  await expect(shapes.first()).toHaveCSS('animation-name', 'none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await expect(shapes.first()).toHaveCSS('animation-name', 'om-skeleton-pulse');
  const runTime = await shapes.first().evaluate(element => {
    const style = getComputedStyle(element);
    return Number.parseFloat(style.animationDuration) * Number(style.animationIterationCount);
  });
  expect(runTime).toBeGreaterThan(0);
  expect(runTime).toBeLessThanOrEqual(5);
  await page.getByRole('tab', { name: 'Code', exact: true }).click();
  await page.getByRole('tab', { name: 'Preview', exact: true }).click();
  await expect(shapes.first()).toBeVisible();
  await expect(shapes).toHaveCount(3);
});

test('guide section links survive reload and focus their corresponding heading', async ({ page }) => {
  await page.goto('/?lang=en#/switch');
  const nav = page.getByRole('navigation', { name: 'Component guide sections' });
  await nav.getByRole('link', { name: 'Usage', exact: true }).click();
  await expect(page).toHaveURL(/#\/switch#usage-heading$/);
  const heading = page.getByRole('heading', { name: 'Usage', exact: true });
  await expect(heading).toBeFocused();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Switch', exact: true })).toBeAttached();
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport();
});

test('Breadcrumbs guide shows the same local selection in Preview and Code', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?lang=en#/breadcrumbs');
  const preview = page.getByRole('tabpanel', { name: 'Preview' });
  const crumb = preview.getByRole('button', { name: 'Foundations' });
  await crumb.press('Space');
  await expect(crumb).toBeFocused();
  await expect(crumb).toHaveAttribute('aria-current', 'page');
  await page.getByRole('tab', { name: 'Code', exact: true }).click();
  const code = page.getByRole('tabpanel', { name: 'Code' });
  await expect(code).toContainText('useState');
  await expect(code).toContainText('setSelected(page)');
  await expect(code).toContainText('<button');
  await page.getByRole('tab', { name: 'Preview', exact: true }).click();
  await expect(crumb).toHaveAttribute('aria-current', 'page');
  await expect(page).toHaveURL(/#\/breadcrumbs$/);
});

test('Inline Loading guide shows the same save lifecycle in Preview and Code', async ({ page }) => {
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?lang=en#/inline-loading');
  const preview = page.getByRole('tabpanel', { name: 'Preview' });
  const status = preview.getByRole('status');
  const trigger = preview.getByRole('button', { name: 'Save project' });
  await expect(status).toHaveAttribute('data-state', 'idle');
  await trigger.press('Enter');
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute('aria-disabled', 'true');
  await expect(status).toHaveAttribute('data-state', 'loading');
  await page.clock.runFor(800);
  await expect(status).toHaveAttribute('data-state', 'success');
  await expect(status).toContainText('Project saved');
  await page.getByRole('tab', { name: 'Code', exact: true }).click();
  const code = page.getByRole('tabpanel', { name: 'Code' });
  await expect(code).toContainText('Button, InlineLoading');
  await expect(code).toContainText("setState('loading')");
  await expect(code).toContainText("setState('success')");
  await page.getByRole('tab', { name: 'Preview', exact: true }).click();
  await expect(status).toHaveAttribute('data-state', 'success');
  await expect(trigger).not.toHaveAttribute('aria-disabled');
  await trigger.press('Space');
  await expect(status).toHaveAttribute('data-state', 'loading');
  await page.clock.runFor(800);
  await expect(status).toHaveAttribute('data-state', 'success');
  await expect(trigger).not.toHaveAttribute('aria-disabled');
});

test('the Breadcrumbs usage explains the local demo in every translated guide', async ({ page }) => {
  const locales = [
    ['ko', '예제에서는 버튼으로 이 페이지 안에서 현재 경로 항목을 바꿀 수 있습니다.'],
    ['ja', 'デモではボタンを使って、このページ内で現在の項目を切り替えます。'],
    ['zh-CN', '演示使用按钮，让你在此页面内切换当前面包屑项。'],
  ] as const;
  for (const [locale, explanation] of locales) {
    await page.goto(`/?lang=${locale}#/breadcrumbs`);
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    await expect(page.locator('#usage .body-copy')).toContainText(explanation);
  }
});
