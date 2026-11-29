import { expect, test } from '@playwright/test';

test('scoped motion preferences preserve focus and immediate native state', async ({ page }) => {
  await page.goto('/#/switch');
  const control = page.locator('.om-switch').first();
  await expect(control).toBeVisible();
  await control.evaluate(element => element.parentElement!.setAttribute('data-om-motion', 'none'));
  await control.focus();
  const wasChecked = await control.isChecked();
  await control.press('Space');
  expect(await control.isChecked()).toBe(!wasChecked);
  await expect(control).toBeFocused();
  expect(await control.evaluate(element => getComputedStyle(element, '::before').transitionDuration)).toBe('0s');
  await control.press('Space');
  expect(await control.isChecked()).toBe(wasChecked);
});

test('scoped accordion closes immediately and leaves focus on the native control', async ({ page }) => {
  await page.goto('/#/accordion');
  const accordion = page.locator('.om-accordion').first();
  const summary = accordion.locator('summary');
  await accordion.evaluate(element => element.setAttribute('data-om-motion', 'none'));
  await summary.focus();
  for (let count = 0; count < 3; count++) await summary.press('Enter');
  await expect(accordion).toHaveAttribute('open', '');
  await expect(summary).toBeFocused();
  await summary.press('Enter');
  await expect(accordion).not.toHaveAttribute('open');
  await expect(accordion.locator('.om-accordion-content')).not.toBeVisible();
});

test('semantic motion roles resolve in both themes and do not suppress adjacent transitions', async ({ page }) => {
  await page.goto('/#/button');
  for (const theme of ['light', 'dark']) {
    await page.locator('html').evaluate((element, name) => element.setAttribute('data-om-theme', name), theme);
    const values = await page.locator('html').evaluate(element => {
      const style = getComputedStyle(element);
      return ['instant', 'press', 'reveal', 'exit', 'reflow'].map(
        role => style.getPropertyValue(`--om-semantic-motion-${role}-duration`).trim(),
      );
    });
    expect(values.map(value => Number.parseFloat(value))).toEqual([0, 0.12, 0.16, 0.22, 0.24]);
  }
  const buttons = page.locator('.om-button');
  await buttons.first().evaluate(element => element.setAttribute('data-om-motion', 'none'));
  await expect(buttons.first()).toHaveCSS('transition-duration', '0s');
  await expect(buttons.nth(1)).not.toHaveCSS('transition-duration', '0s');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(buttons.nth(1)).toHaveCSS('transition-duration', '0s');
});

test('scoped preference leaves consumer-defined button motion active', async ({ page }) => {
  await page.goto('/#/button');
  const button = page.locator('.playground .preview .om-button').first();
  await page.addStyleTag({ content: '@keyframes consumer-motion { to { opacity: .5 } } .consumer-motion { animation: consumer-motion 2s infinite; }' });
  await button.evaluate(element => {
    element.classList.add('consumer-motion');
    element.parentElement!.setAttribute('data-om-motion', 'none');
  });
  await expect(button).toHaveCSS('animation-name', 'consumer-motion');
  await expect(button).toHaveCSS('transition-duration', '0s');
});
