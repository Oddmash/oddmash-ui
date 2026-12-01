import { expect, test } from '@playwright/test';
import { componentIds } from '../../demo/content';
import { chooseDocsTheme } from './docs-test-helpers';

test('gallery covers the catalog and preserves the results, position and card focus on return', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 760 });
  await page.goto('/#/overview');
  const main = page.getByRole('main');
  const cards = main.locator('.gallery-grid .gallery-link');
  expect(await cards.evaluateAll(links => links.map(link => link.getAttribute('href')).sort()))
    .toEqual(componentIds.map(id => `#/${id}`).sort());
  await expect(main.locator('.gallery-sample:not([inert])')).toHaveCount(0);
  await expect(main.getByRole('list', { name: 'Components' })).toBeVisible();
  const search = main.getByRole('searchbox', { name: 'Search components' });
  const filter = main.getByRole('button', { name: 'Inputs', exact: true });
  await filter.click();
  await search.fill('a');
  const select = main.getByRole('link', { name: 'Switch', exact: true });
  await select.scrollIntoViewIfNeeded();
  const position = await page.evaluate(() => window.scrollY);
  expect(position).toBeGreaterThan(0);
  await select.press('Enter');
  await expect(page).toHaveURL(/#\/switch$/);
  await expect(page.locator('#page-title')).toBeFocused();
  await expect(main.locator('.preview').getByRole('switch').first()).toBeVisible();
  await page.goBack();
  await expect(search).toHaveValue('a');
  await expect(filter).toHaveAttribute('aria-pressed', 'true');
  await expect(select).toBeFocused();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(position);
  await search.fill('not-a-component-at-all');
  await expect(main.getByRole('status')).toHaveText('No matching components.');
  await expect(cards).toHaveCount(0);
});

test('compact localized gallery opens details, and section navigation reaches the moved examples', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('/?lang=ko#/overview');
  const search = page.getByRole('searchbox', { name: '컴포넌트 검색' });
  await search.fill('날짜 범위');
  const card = page.getByRole('main').getByRole('link', { name: '기간 선택기', exact: true });
  await expect(card).toBeVisible();
  const preview = card.locator('../..').locator('.gallery-sample');
  await preview.scrollIntoViewIfNeeded();
  expect(await preview.evaluate((element) => {
    const frame = element.getBoundingClientRect();
    const sample = element.firstElementChild!.getBoundingClientRect();
    return sample.top >= frame.top - 1 && sample.bottom <= frame.bottom + 1;
  })).toBe(true);
  const frame = await preview.boundingBox();
  expect(frame).not.toBeNull();
  await page.mouse.click(frame!.x + frame!.width / 2, frame!.y + frame!.height / 2);
  await expect(page).toHaveURL(/#\/date-range-picker$/);
  await expect(page.locator('#page-title')).toHaveText('기간 선택기');
  await page.goBack();
  await expect(search).toHaveValue('날짜 범위');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole('navigation', { name: '문서 섹션' }).getByRole('link', { name: '패턴', exact: true }).click();
  await expect(page).toHaveURL(/#\/patterns$/);
  await page.getByRole('main').locator('a[href="#/interaction-pattern"]').click();
  const lab = page.locator('.pattern-content .interaction-lab');
  await expect(lab).toBeVisible();
  await lab.locator('input').first().fill('Demo project');
  await lab.locator('button[type=submit]').click();
  await expect(lab.getByRole('status')).toContainText('Demo project');
});

test('gallery fits all supported languages and both themes', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/#/overview');
  await chooseDocsTheme(page, 'Light');
  await page.screenshot({ path: testInfo.outputPath('gallery-light.png'), animations: 'disabled' });
  await chooseDocsTheme(page, 'Dark');
  await page.screenshot({ path: testInfo.outputPath('gallery-dark.png'), animations: 'disabled' });
  await page.setViewportSize({ width: 320, height: 780 });
  for (const locale of ['en', 'ko', 'ja', 'zh-CN']) {
    await page.goto(`/?lang=${locale}#/overview`);
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    await expect(page.locator('.gallery-grid li').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await page.screenshot({ path: testInfo.outputPath('gallery-mobile.png'), animations: 'disabled' });
});
