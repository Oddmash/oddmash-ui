import { expect, test, type Locator } from '@playwright/test';

const moveOutside = async (stage: Locator) => {
  const outside = await stage.evaluate(element => {
    const box = element.getBoundingClientRect();
    const { innerWidth, innerHeight } = element.ownerDocument.defaultView!;
    return [
      { x: 1, y: 1 },
      { x: innerWidth - 2, y: 1 },
      { x: 1, y: innerHeight - 2 },
      { x: innerWidth - 2, y: innerHeight - 2 },
    ].find(({ x, y }) => x < box.left || x >= box.right || y < box.top || y >= box.bottom);
  });
  if (!outside) throw new Error('No in-viewport point outside the preview');
  await stage.page().mouse.move(outside.x, outside.y);
  await expect.poll(() => stage.evaluate(element => element.matches(':hover'))).toBe(false);
};

test('Textarea stays mounted through hover, first input and replay resume', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.install();
  await page.goto('/#/overview');
  const stage = page.locator('[data-preview="textarea"]');
  await stage.scrollIntoViewIfNeeded();
  const input = stage.getByRole('textbox', { name: 'Release notes' });
  await expect(input).toBeVisible();
  await input.evaluate(element => element.setAttribute('data-probe', 'original'));
  await input.hover();
  const before = await stage.getAttribute('data-live-step');
  await page.clock.runFor(1700);
  await expect(stage).not.toHaveAttribute('data-live-step', before!);
  await expect(input).toHaveAttribute('data-probe', 'original');
  await expect(stage.getByRole('button', { name: 'Try it — Textarea' })).toHaveCount(0);

  await input.click();
  await expect(input).toBeFocused();
  await page.keyboard.press('Home');
  await page.keyboard.type('Author ');
  await expect(input).toHaveValue(/^Author /);
  const whileEditing = await stage.getAttribute('data-live-step');
  await moveOutside(stage);
  await page.clock.runFor(2800);
  await expect(stage).toHaveAttribute('data-live-step', whileEditing!);
  await expect(input).toHaveValue(/^Author /);

  await input.evaluate(element => (element as HTMLElement).blur());
  await expect(stage).toHaveAttribute('data-mode', 'paused');
  await page.clock.runFor(1700);
  await expect(input).toHaveValue(/^Author /);
  await stage.getByRole('button', { name: 'Resume Textarea preview' }).click();
  await expect(stage).toHaveAttribute('data-mode', 'loop');
  await page.clock.runFor(1700);
  await expect(stage).not.toHaveAttribute('data-live-step', whileEditing!);
  await expect(input).toHaveAttribute('data-probe', 'original');
});

test('Select opens on its first keyboard action and does not replay while its popup owns focus', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.install();
  await page.goto('/#/overview');
  const stage = page.locator('[data-preview="select"]');
  await stage.scrollIntoViewIfNeeded();
  const select = stage.getByRole('combobox', { name: 'Environment' });
  await select.press('Enter');
  const list = stage.getByRole('listbox');
  await expect(list).toBeVisible();
  await expect(select).toBeFocused();
  const held = await stage.getAttribute('data-live-step');
  await moveOutside(stage);
  await page.clock.runFor(2800);
  await expect(list).toBeVisible();
  await expect(stage).toHaveAttribute('data-live-step', held!);
  await list.getByRole('option', { name: 'Production' }).click();
  await expect(select).toHaveText('Production');
  await expect(list).toBeHidden();
});

test('an expanded popup keeps ownership when its focus is outside the stage DOM', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.install();
  await page.goto('/#/overview');
  const stage = page.locator('[data-preview="select"]');
  await stage.scrollIntoViewIfNeeded();
  await stage.evaluate(element => {
    // The pilot's Select is inline. Model an expanded trigger and a portaled focus target separately.
    const trigger = document.createElement('button');
    const popup = document.createElement('button');
    popup.id = 'gallery-audit-portaled-popup';
    popup.textContent = 'Portaled preview option';
    trigger.dataset.auditTrigger = '';
    trigger.setAttribute('aria-expanded', 'true');
    trigger.setAttribute('aria-controls', popup.id);
    element.querySelector('[data-gallery-stage]')!.append(trigger);
    document.body.append(popup);
    popup.focus({ preventScroll: true });
  });
  await expect(page.getByRole('button', { name: 'Portaled preview option' })).toBeFocused();
  await expect(stage).toHaveAttribute('data-mode', 'interactive');
  const held = await stage.getAttribute('data-live-step');
  await page.clock.runFor(2800);
  await expect(stage).toHaveAttribute('data-live-step', held!);
  await stage.locator('[data-audit-trigger]').evaluate(element => element.setAttribute('aria-expanded', 'false'));
  await expect(stage).toHaveAttribute('data-mode', 'loop');
  await page.clock.runFor(1700);
  await expect(stage).not.toHaveAttribute('data-live-step', held!);
});

test('Calendar selects an enabled day on the first click and respects an explicit pause', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.install();
  await page.goto('/#/overview');
  const stage = page.locator('[data-preview="date-calendar"]');
  await stage.scrollIntoViewIfNeeded();
  await stage.getByRole('button', { name: /Pause .* preview/ }).click();
  const day = stage.getByRole('grid').locator('button:not(:disabled):not([data-selected])').first();
  const dayName = (await day.getAttribute('aria-label'))!;
  await day.click();
  const selected = stage.getByRole('grid').getByRole('button', { name: dayName, exact: true });
  await expect(selected).toHaveAttribute('data-selected', 'true');
  await moveOutside(stage);
  const held = await stage.getAttribute('data-live-step');
  await page.clock.runFor(2800);
  await expect(stage).toHaveAttribute('data-live-step', held!);
  await expect(selected).toHaveAttribute('data-selected', 'true');
});

test.describe('touch', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });

  test('Select opens on the first tap with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/#/overview');
    const stage = page.locator('[data-preview="select"]');
    await stage.scrollIntoViewIfNeeded();
    const select = stage.getByRole('combobox', { name: 'Environment' });
    await select.tap();
    await expect(stage.getByRole('listbox')).toBeVisible();
    await stage.getByRole('option', { name: 'Production' }).tap();
    await expect(select).toHaveText('Production');
    await expect(stage.getByRole('listbox')).toBeHidden();
  });
});

test('Calendar autoplay keeps the grid named without announcing background changes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.install();
  await page.goto('/#/overview');
  const stage = page.locator('[data-preview="date-calendar"]');
  await stage.scrollIntoViewIfNeeded();
  const grid = stage.getByRole('grid');
  const period = stage.locator('.om-date-calendar-announcement');
  await expect(period).toHaveAttribute('aria-live', 'off');
  await expect(grid).toHaveAccessibleName(/November 202[67]/);
  const initial = await stage.getAttribute('data-live-step');
  await page.clock.runFor(1700);
  await expect(stage).not.toHaveAttribute('data-live-step', initial!);
  await expect(period).toHaveAttribute('aria-live', 'off');

  const next = stage.getByRole('button', { name: 'Next month' });
  await next.focus();
  await expect(period).toHaveAttribute('aria-live', 'polite');
  await next.press('Enter');
  await expect(grid).toHaveAccessibleName(/December 202[67]/);
  await expect(period).toHaveText(/December 202[67]/);
});
