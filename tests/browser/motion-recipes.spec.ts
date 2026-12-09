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
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.body.clientWidth), recipe.id).toBe(true);
  }
  expect(errors).toEqual([]);
});

test('keyboard drag alternatives and Mobile action dismissal maintain focus', async ({ page }) => {
  await page.goto('/#/motion-gallery/drag-reorder');
  await expect(page.locator('.om-recipe-drag-handle').first()).toHaveJSProperty('tabIndex', -1);
  await expect(page.getByRole('button', { name: /Drag to reorder/ })).toHaveCount(0);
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
  await action.press('Enter');
  await archive.press('Enter');
  const restore = page.getByRole('button', { name: 'Restore sample' });
  await expect(restore).toBeFocused();
  await expect(action).toHaveCount(0);
  await expect(page.getByText('Sample entry archived')).toBeVisible();
  await restore.press('Enter');
  await expect(action).toBeFocused();
  await action.press('Enter');
  await expect(archive).toBeVisible();
});

test('progress and loading preserve immediate accessible state in reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/motion-gallery/step-progress');
  const progress = page.getByRole('progressbar', { name: 'Import progress' });
  const previous = page.getByRole('button', { name: 'Previous step' });
  const next = page.getByRole('button', { name: 'Next step' });
  await expect(previous).toHaveAttribute('aria-disabled', 'true');
  await previous.press('Enter');
  await expect(progress).toHaveAttribute('value', '1');
  await next.press('Enter');
  await expect(progress).toHaveAttribute('value', '2');
  await expect(next).toBeFocused();
  await page.goto('/#/motion-gallery/orbit-loading');
  await page.getByRole('spinbutton').fill('500');
  const status = page.locator('.gallery-preview [role="status"]');
  const liveRegion = await status.elementHandle();
  await page.getByRole('button', { name: 'Load preview' }).click();
  await expect(page.locator('.om-recipe-orbit')).toHaveCSS('animation-name', 'none');
  await expect(page.getByText('Preview ready', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Replay animation' }).click();
  await expect(status).toHaveText('Loading preview');
  expect(await liveRegion!.evaluate(element => element.isConnected)).toBe(true);
  await expect(status).toHaveText('Preview ready');
});

test('a loading run retains its duration until replay', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.install();
  await page.goto('/#/motion-gallery/orbit-loading');
  const duration = page.getByRole('spinbutton');
  await duration.fill('3000');
  await page.getByRole('button', { name: 'Load preview' }).click();
  const orbit = page.locator('.om-recipe-orbit');
  await expect(orbit).toHaveCSS('animation-duration', '3s');
  await duration.fill('500');
  await expect(orbit).toHaveCSS('animation-duration', '3s');
  await page.clock.fastForward(1500);
  await expect(orbit).toBeVisible();
  await page.clock.fastForward(1600);
  await expect(page.getByText('Preview ready', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Replay animation' }).click();
  await expect(orbit).toHaveCSS('animation-duration', '0.5s');
  await page.clock.fastForward(550);
  await expect(page.getByText('Preview ready', { exact: true })).toBeVisible();
});

test('the loading orbit pauses offscreen and when the document is hidden', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 400 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto('/#/motion-gallery/orbit-loading');
  await page.getByRole('spinbutton').fill('3000');
  await page.getByRole('button', { name: 'Load preview' }).click();

  const orbit = page.locator('.om-recipe-orbit');
  const status = page.locator('.gallery-preview [role="status"]');
  await orbit.scrollIntoViewIfNeeded();
  await expect(orbit).toHaveCSS('animation-play-state', 'running');
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect.poll(() => orbit.evaluate(element => element.getBoundingClientRect().top)).toBeGreaterThan(400);
  await expect(orbit).toHaveCSS('animation-play-state', 'paused');

  await orbit.scrollIntoViewIfNeeded();
  await expect(orbit).toHaveCSS('animation-play-state', 'running');
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(orbit).toHaveCSS('animation-play-state', 'paused');
  await expect(status).toHaveText('Loading preview');

  await page.clock.fastForward(3000);
  await expect(status).toHaveText('Preview ready');
  await expect(orbit).toHaveCount(0);
});

test('changing to reduced motion centers the magnetic label immediately', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#/motion-gallery/magnetic-button');
  const button = page.getByRole('button', { name: 'Pin preview' });
  const label = button.locator('.om-recipe-magnetic-label');
  // Keep the pointer away from the rounded corner, outside the painted hit region.
  const bounds = (await button.boundingBox())!;
  await button.hover({ position: { x: bounds.width / 4, y: bounds.height / 2 } });
  await expect(label).not.toHaveCSS('translate', 'none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(label).toHaveCSS('translate', 'none');
  await page.mouse.move(0, 0);
  await expect(label).toHaveCSS('translate', 'none');
});
