import { expect, test } from '@playwright/test';
import { chooseDocsTheme } from './docs-test-helpers';

test('density is scoped, reversible and independent of theme', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('/#/button');
  const demo = page.locator('.playground .preview');
  const button = demo.locator('.om-button').first();
  await expect(button).toHaveCSS('min-height', '40px');
  await demo.evaluate(element => element.setAttribute('data-om-density', 'compact'));
  await expect(button).toHaveCSS('min-height', '28px');
  await button.evaluate(element => element.setAttribute('data-om-density', 'default'));
  await expect(button).toHaveCSS('min-height', '40px');
  await button.evaluate(element => element.removeAttribute('data-om-density'));
  await demo.evaluate(element => element.setAttribute('data-om-density', 'touch'));
  await expect(button).toHaveCSS('min-height', '44px');
  await expect(page.locator('.docs-search-trigger')).toHaveCSS('min-height', '40px');
  await chooseDocsTheme(page, 'Dark');
  await expect(button).toHaveCSS('min-height', '44px');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.body.clientWidth)).toBe(true);
});

test('theme selection switches foreground and background without interpolating them', async ({ page }) => {
  await page.goto('/#/button');
  await page.evaluate(() => {
    const root = document.documentElement;
    new MutationObserver(() => {
      if (root.dataset.omTheme !== 'dark') return;
      const button = document.querySelector('.docs-search-trigger');
      if (button) root.dataset.testTransition = getComputedStyle(button).transitionDuration;
    }).observe(root, { attributes: true, attributeFilter: ['data-om-theme'] });
  });
  await chooseDocsTheme(page, 'Dark');
  await expect(page.locator('html')).toHaveAttribute('data-test-transition', '0s');
  await expect(page.locator('html')).not.toHaveAttribute('data-om-theme-switching', '');
});

test('touch profile gives single-digit pagination targets at least 44px in both dimensions', async ({ page }) => {
  await page.goto('/#/pagination');
  const preview = page.locator('.playground .preview');
  await preview.evaluate(element => element.setAttribute('data-om-density', 'touch'));
  const pageNumber = preview.locator('.om-pagination > :is(button, a)').filter({ hasText: /^2$/ }).first();
  await expect(pageNumber).toBeVisible();
  const bounds = (await pageNumber.boundingBox())!;
  expect(bounds.width).toBeGreaterThanOrEqual(44);
  expect(bounds.height).toBeGreaterThanOrEqual(44);
});

test('appearance examples fit narrow and wide layouts and retain focus in a scoped overlay', async ({ page }) => {
  await page.goto('/#/radius');
  const workspace = page.getByRole('heading', { name: 'Compact workspace' }).locator('..');
  const settings = page.getByRole('heading', { name: 'Project settings' }).locator('..');
  const tasks = page.getByRole('heading', { name: 'Touch task queue' }).locator('..');
  const soft = page.getByRole('region', { name: 'Soft corners' });
  await soft.evaluate(element => element.setAttribute('data-om-density', 'touch'));

  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const theme of ['Light', 'Dark'] as const) {
      await chooseDocsTheme(page, theme);
      await expect(workspace.getByRole('textbox')).toHaveCSS('min-height', '28px');
      await expect(settings.getByRole('textbox')).toHaveCSS('min-height', '40px');
      await expect(tasks.getByRole('textbox')).toHaveCSS('min-height', '44px');
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.body.clientWidth)).toBe(true);
    }
  }

  await page.emulateMedia({ forcedColors: 'active' });
  const invalid = soft.getByRole('textbox', { name: 'Invalid project name' });
  await invalid.focus();
  await expect(invalid).toHaveAttribute('aria-invalid', 'true');
  await expect(invalid).toHaveCSS('outline-style', 'solid');
  await expect(soft.getByRole('button', { name: 'Unavailable' })).toBeDisabled();
  const trigger = soft.getByRole('button', { name: 'Edit project' });
  await trigger.press('Enter');
  const dialog = page.getByRole('dialog', { name: 'Edit project' });
  await expect(dialog.getByRole('textbox')).toHaveCSS('min-height', '44px');
  await expect(dialog.getByRole('textbox')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
});
