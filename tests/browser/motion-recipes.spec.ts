import { expect, test } from '@playwright/test';
import { recipes } from '../../demo/motion-gallery/catalog';

test('all twelve recipe previews load and fit at a narrow viewport', async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  const errors: Error[] = [];
  page.on('pageerror', error => errors.push(error));
  expect(recipes).toHaveLength(12);
  for (const recipe of recipes) {
    await page.goto(`/#/motion-gallery/${recipe.id}`);
    await expect(page.getByRole('heading', { name: recipe.title, exact: true })).toBeVisible();
    const preview = page.locator('.gallery-preview');
    await expect(preview.locator('button, input').first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), recipe.id).toBe(320);
  }
  expect(errors).toEqual([]);
});

test('keyboard drag alternatives and Mobile action dismissal maintain focus', async ({ page }) => {
  await page.goto('/#/motion-gallery/drag-reorder');
  const down = page.getByRole('button', { name: 'Move down: Collect events' });
  await down.press('Enter');
  await expect(down).toBeFocused();
  await expect(page.getByText('Collect events · Position 2')).toBeVisible();
  await page.goto('/#/motion-gallery/swipe-action');
  const action = page.locator('.om-swipe > button');
  await action.press('Enter');
  const archive = page.getByRole('button', { name: 'Archive' });
  await expect(archive).toBeVisible();
  await archive.press('Escape');
  await expect(action).toBeFocused();
  await expect(action).toHaveAttribute('aria-expanded', 'false');
});

test('progress and loading preserve immediate accessible state in reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/motion-gallery/step-progress');
  const progress = page.getByRole('progressbar', { name: 'Import progress' });
  const next = page.getByRole('button', { name: 'Next step' });
  await next.press('Enter');
  await expect(progress).toHaveAttribute('value', '2');
  await expect(next).toBeFocused();
  await page.goto('/#/motion-gallery/orbit-loading');
  await page.getByRole('spinbutton').fill('500');
  await page.getByRole('button', { name: 'Replay animation' }).click();
  await expect(page.locator('.om-recipe-orbit')).toHaveCSS('animation-name', 'none');
  await expect(page.getByText('Preview ready', { exact: true })).toBeVisible();
});
