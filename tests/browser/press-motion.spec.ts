import { expect, test } from '@playwright/test';

test('press feedback keeps the native hit area and activation stationary', async ({ page }) => {
  await page.goto('/#/button');
  const button = page.locator('.playground .preview .om-button').first();
  const size = await button.evaluate((element: HTMLButtonElement) => ({ width: element.offsetWidth, height: element.offsetHeight }));
  const bounds = (await button.boundingBox())!;
  await button.evaluate(element => {
    element.addEventListener('click', () => {
      element.setAttribute('data-test-clicks', String(Number(element.getAttribute('data-test-clicks')) + 1));
    });
  });
  const restingFill = await button.evaluate(element => getComputedStyle(element).backgroundColor);
  await page.mouse.move(bounds.x + bounds.width / 2, Math.ceil(bounds.y + 0.1));
  await page.mouse.down();
  await expect(button).not.toHaveCSS('background-color', restingFill);
  await expect(button).toHaveCSS('box-shadow', 'none');
  expect(await button.boundingBox()).toEqual(bounds);
  expect(await button.evaluate((element: HTMLButtonElement) => ({ width: element.offsetWidth, height: element.offsetHeight }))).toEqual(size);
  await page.mouse.up();
  await expect(button).toHaveAttribute('data-test-clicks', '1');
  await expect(button).toHaveCSS('background-color', restingFill);
  await button.focus();
  await button.press('Space');
  await expect(button).toBeFocused();
});

test('reduced motion and the scoped preference skip animated press feedback', async ({ page }) => {
  await page.goto('/#/button');
  const button = page.locator('.playground .preview .om-button').first();
  const bounds = (await button.boundingBox())!;
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await button.evaluate(element => element.setAttribute('data-om-motion', 'none'));
  await page.mouse.down();
  await expect(button).toHaveCSS('box-shadow', 'none');
  await page.mouse.up();
  await button.evaluate(element => element.removeAttribute('data-om-motion'));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.mouse.down();
  await expect(button).toHaveCSS('box-shadow', 'none');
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

test('switch reverses while the thumb is still travelling', async ({ page }) => {
  await page.goto('/#/switch');
  const toggle = page.locator('.playground .preview .om-switch');
  await expect(toggle).toBeChecked();
  await toggle.evaluate(element => { element.style.setProperty('--om-switch-travel-duration', '1s'); });
  const thumbPosition = () => toggle.evaluate(element => {
    const transform = getComputedStyle(element, '::before').transform;
    return transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).m41;
  });
  await toggle.press('Space');
  let reversalPoint = 0;
  await expect.poll(async () => {
    reversalPoint = await thumbPosition();
    return reversalPoint > 0 && reversalPoint < 12;
  }).toBe(true);
  await toggle.press('Space');
  await expect(toggle).toBeChecked();
  await expect(toggle).toBeFocused();
  await expect.poll(async () => {
    const position = await thumbPosition();
    return position > reversalPoint && position < 18;
  }).toBe(true);
  await expect.poll(() => toggle.evaluate(element => getComputedStyle(element, '::before').transform)).toBe('matrix(1, 0, 0, 1, 18, 0)');
});
