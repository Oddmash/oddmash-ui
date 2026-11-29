import { expect, test } from '@playwright/test';
import { recipes } from '../../demo/motion-gallery/catalog';
import { readFile } from 'node:fs/promises';

test('registry identities, bounds and source paths match the built examples', async ({ request }) => {
  expect(new Set(recipes.map(recipe => recipe.id)).size).toBe(recipes.length);
  const index = await request.get('/llms.txt');
  expect(index.ok()).toBe(true);
  const links = await index.text();
  for (const recipe of recipes) {
    const { initial, min, max, step } = recipe.parameter;
    expect(initial).toBeGreaterThanOrEqual(min);
    expect(initial).toBeLessThanOrEqual(max);
    expect((initial - min) % step).toBe(0);
    expect(links).toContain(`#/motion-gallery/${recipe.id}`);
  }
});

test('search and copy use the selected recipe and its exact source', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: {
      writeText: async (text: string) => { document.documentElement.dataset.clipboard = text; },
    } });
  });
  await page.goto('/#/motion-gallery');
  await page.getByRole('searchbox', { name: 'Find a recipe' }).fill('clipboard');
  await expect(page.getByRole('link', { name: 'Spring switch' })).toHaveCount(0);
  await page.getByRole('link', { name: 'Copy confirmation' }).click();
  await expect(page.getByRole('heading', { name: 'Copy confirmation' })).toBeFocused();
  const copy = page.getByRole('button', { name: 'Copy path' });
  await copy.click();
  await expect(page.getByRole('status').filter({ hasText: 'Path copied' })).toBeVisible();
  await page.getByRole('button', { name: 'Copy source copy-confirmation.tsx' }).click();
  const source = await readFile('demo/motion-gallery/copy-confirmation.tsx', 'utf8');
  await expect(page.locator('html')).toHaveAttribute('data-clipboard', source);
});

test('keyboard confirmation can be canceled and reset at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('/#/motion-gallery/hold-to-confirm');
  const hold = page.getByRole('button', { name: 'Hold to clear' });
  await hold.press('Enter');
  const confirm = page.getByRole('button', { name: 'Confirm clear' });
  await expect(confirm).toBeFocused();
  await confirm.press('Escape');
  await expect(hold).toBeFocused();
  await expect(confirm).toBeHidden();
  await page.getByRole('button', { name: 'Clear without holding' }).click();
  await confirm.press('Enter');
  await expect(page.getByText('Sample history cleared')).toBeVisible();
  await page.getByRole('button', { name: 'Reset demo' }).click();
  await expect(hold).toHaveAttribute('aria-disabled', 'false');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('localized deep links preserve native motion-free keyboard state', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.goto('/?lang=ko#/motion-gallery/spring-switch');
  await expect(page.getByRole('heading', { name: '스프링 스위치' })).toBeVisible();
  const toggle = page.locator('.om-recipe-spring');
  await toggle.press('Space');
  await expect(toggle).toBeChecked();
  await expect(toggle).toBeFocused();
  expect(await toggle.evaluate(element => getComputedStyle(element, '::before').transitionProperty)).toBe('none');
});
