import { expect, test } from '@playwright/test';

test('native press travels and releases without moving button layout', async ({ page }) => {
  await page.goto('/#/button');
  const button = page.locator('.playground .preview .om-button').first();
  const size = await button.evaluate((element: HTMLButtonElement) => ({ width: element.offsetWidth, height: element.offsetHeight }));
  const bounds = (await button.boundingBox())!;
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await page.mouse.down();
  await expect(button).toHaveCSS('translate', '0px 1px');
  expect(await button.evaluate((element: HTMLButtonElement) => ({ width: element.offsetWidth, height: element.offsetHeight }))).toEqual(size);
  await page.mouse.up();
  await expect(button).toHaveCSS('translate', 'none');
  await button.focus();
  await button.press('Space');
  await expect(button).toBeFocused();
});

test('reduced motion and the scoped preference skip press displacement', async ({ page }) => {
  await page.goto('/#/button');
  const button = page.locator('.playground .preview .om-button').first();
  const bounds = (await button.boundingBox())!;
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await button.evaluate(element => element.setAttribute('data-om-motion', 'none'));
  await page.mouse.down();
  await expect(button).toHaveCSS('translate', 'none');
  await page.mouse.up();
  await button.evaluate(element => element.removeAttribute('data-om-motion'));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.mouse.down();
  await expect(button).toHaveCSS('translate', 'none');
  await page.mouse.up();
});

test('rapid keyboard switching preserves native state, focus and both transition endpoints', async ({ page }) => {
  await page.goto('/#/switch');
  const toggle = page.locator('.playground .preview .om-switch');
  await expect(toggle).toBeChecked();
  await toggle.press('Space');
  await toggle.press('Space');
  await toggle.press('Space');
  await expect(toggle).not.toBeChecked();
  await expect(toggle).toBeFocused();
  await expect.poll(() => toggle.evaluate(element => getComputedStyle(element, '::before').transform)).toBe('none');
  await toggle.press('Space');
  await expect(toggle).toBeChecked();
  await expect.poll(() => toggle.evaluate(element => getComputedStyle(element, '::before').transform)).toBe('matrix(1, 0, 0, 1, 18, 0)');
});
