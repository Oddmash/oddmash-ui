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

test('the Dialog portal honors its own motion scope without affecting a neighboring portal', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#/radius');
  const scoped = page.getByRole('region', { name: 'Default corners' });
  const neighboring = page.getByRole('region', { name: 'Soft corners' });
  const portal = scoped.locator(':scope > div').last();
  await portal.evaluate(element => element.setAttribute('data-om-motion', 'none'));

  const trigger = scoped.getByRole('button', { name: 'Edit project' });
  await trigger.click();
  await expect(portal.getByRole('dialog')).toHaveCSS('animation-name', 'none');
  await expect(portal.locator('.om-dialog-overlay')).toHaveCSS('animation-name', 'none');
  await page.keyboard.press('Escape');
  await expect(portal.getByRole('dialog')).toHaveCount(0);
  await expect(trigger).toBeFocused();

  await neighboring.getByRole('button', { name: 'Edit project' }).click();
  await expect(neighboring.getByRole('dialog')).not.toHaveCSS('animation-name', 'none');
  await expect(neighboring.locator('.om-dialog-overlay')).toHaveCSS('animation-name', 'om-overlay-in');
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

test('toast motion keeps legacy scoped overrides and accepts an explicit toast override', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const start = new Date('2026-01-01T00:00:00Z');
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(start.getTime() + 1000));
  await page.goto('/#/toast-provider');
  const viewport = page.getByTestId('managed-toast-viewport');
  const show = page.getByRole('button', { name: 'Show saved notification' });
  await viewport.evaluate(element => {
    element.style.setProperty('--om-semantic-duration-ms-220', '0s');
    element.style.setProperty('--om-semantic-duration-ms-240', '0s');
    element.style.setProperty('--om-semantic-easing-curve-0-4-0-0-2-1', 'linear');
  });
  await show.dispatchEvent('click');
  await page.clock.runFor(32);
  const open = viewport.locator('.om-toast[data-state="open"]');
  const closing = viewport.locator('.om-toast[data-state="closing"]');
  await expect(open).toHaveCSS('animation-duration', '0s');
  await open.getByRole('button').press('Enter');
  await expect(closing).toHaveCSS('animation-duration', '0s');
  await expect(closing).toHaveCSS('animation-timing-function', 'linear');

  await page.clock.runFor(300);
  await viewport.evaluate(element => {
    element.style.setProperty('--om-toast-exit-duration', '70ms');
    element.style.setProperty('--om-toast-exit-ease', 'ease-in');
  });
  await show.dispatchEvent('click');
  await page.clock.runFor(32);
  await open.getByRole('button').press('Enter');
  await expect(closing).toHaveCSS('animation-duration', '0.07s');
  await expect(closing).toHaveCSS('animation-timing-function', 'ease-in');
});
