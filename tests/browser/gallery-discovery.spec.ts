import { expect, test } from '@playwright/test';

for (const colorScheme of ['light', 'dark'] as const) {
  test(`the compact ${colorScheme} gallery exposes the first action and input without scrolling`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 780 });
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
    for (const locale of ['en', 'ko', 'ja', 'zh-CN']) {
      await page.goto(`/?lang=${locale}#/overview`);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      const first = page.locator('[data-preview="button"] [data-gallery-stage]').getByRole('button');
      const field = page.locator('[data-preview="input"]').getByRole('textbox');
      await expect(first).toBeInViewport({ ratio: 1 });
      await expect(field).toBeInViewport({ ratio: 1 });
      await field.press('Shift');
      await expect(field).toBeFocused();
      await expect(field).toHaveCSS('outline-style', 'solid');
      await field.fill('Gallery');
      await expect(field).toHaveValue('Gallery');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    }
  });
}

test('the compact height applies only below the two-column container threshold', async ({ page }) => {
  await page.setViewportSize({ width: 820, height: 780 });
  await page.goto('/?lang=en#/overview');
  const container = page.locator('.gallery-tile-container');
  const grid = container.locator('.gallery-tiles');
  const tile = grid.locator('li:has([data-preview="button"])').first();

  await container.evaluate(element => { element.style.inlineSize = '511px'; });
  await expect(grid).toHaveCSS('--gallery-tile-columns', '1');
  await expect(tile).toHaveCSS('min-block-size', '160px');

  await container.evaluate(element => { element.style.inlineSize = '512px'; });
  await expect(grid).toHaveCSS('--gallery-tile-columns', '2');
  expect(await tile.evaluate(element => parseFloat(getComputedStyle(element).minBlockSize))).toBeGreaterThan(160);
});
