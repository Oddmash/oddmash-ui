import { expect, test, type Locator } from '@playwright/test';

const remaining = (card: Locator) => card.evaluate(element => Number((element as HTMLElement).style.getPropertyValue('--om-toast-remaining')));

type LayoutTrace = Window & { toastLayoutPasses?: string[][] };

test('the toast stack measures each open card before writing its layout', async ({ page }) => {
  await page.addInitScript(() => {
    const completed: string[][] = [];
    (window as LayoutTrace).toastLayoutPasses = completed;
    let pass: string[] = [];
    const offsetHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetHeight')!;
    Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
      ...offsetHeight,
      get(this: HTMLElement) {
        if (this.classList.contains('om-toast')) pass.push('read');
        return offsetHeight.get!.call(this);
      },
    });
    const setProperty = CSSStyleDeclaration.prototype.setProperty;
    CSSStyleDeclaration.prototype.setProperty = function (name, value, priority) {
      if (name === '--om-toast-offset') pass.push('write');
      if (name === '--om-toast-stack-height') {
        completed.push(pass);
        pass = [];
      }
      setProperty.call(this, name, value, priority);
    };
  });

  await page.goto('/#/toast-provider');
  await page.getByRole('button', { name: 'Show saved notification' }).click();
  await page.getByRole('button', { name: 'Show error notification' }).click();

  await expect.poll(() => page.evaluate(() => (window as LayoutTrace).toastLayoutPasses?.some(
    pass => pass.join(' ') === 'read read write write',
  ))).toBe(true);
});

test('managed toast countdown follows expiry and freezes on hover or keyboard focus', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#/toast-provider');
  const saved = page.getByRole('button', { name: 'Show saved notification' });
  const error = page.getByRole('button', { name: 'Show error notification' });
  const viewport = page.getByTestId('managed-toast-viewport');
  const card = viewport.locator('[data-toast-id][data-state="open"]');
  await saved.click();
  await expect(card.locator('.om-toast-progress')).toBeVisible();
  await expect.poll(() => remaining(card)).toBeLessThan(0.95);
  await card.locator('.om-toast').hover();
  await page.waitForTimeout(100);
  const hovered = await remaining(card);
  const ratio = await card.locator('.om-toast-progress').evaluate(track => track.firstElementChild!.getBoundingClientRect().width / track.getBoundingClientRect().width);
  expect(ratio).toBeCloseTo(hovered, 2);
  await page.waitForTimeout(400);
  expect(await remaining(card)).toBeCloseTo(hovered, 3);
  const close = card.getByRole('button');
  await close.focus();
  await saved.hover();
  await page.waitForTimeout(400);
  expect(await remaining(card)).toBeCloseTo(hovered, 3);
  await saved.focus();
  await expect.poll(() => remaining(card)).toBeLessThan(hovered - 0.03);
  await expect(card).toHaveCount(0, { timeout: 5000 });
  await error.click();
  await expect(card.getByRole('alert')).toBeVisible();
  await expect(card.locator('.om-toast-progress')).toHaveCount(0);
});
