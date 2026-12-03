import { expect, test, type Locator } from '@playwright/test';

const gallery = '/#/motion-gallery';
const thumbStyle = (toggle: Locator, property: string) =>
  toggle.evaluate((element, property) => getComputedStyle(element, '::before').getPropertyValue(property), property);

test('Fold presses and settles in both directions without moving the hit area', async ({ page }) => {
  await page.goto(gallery);
  const stage = page.getByRole('region', { name: 'Oddmash Fold' });
  const toggle = stage.getByRole('switch');
  await toggle.scrollIntoViewIfNeeded();
  const bounds = (await toggle.boundingBox())!;
  await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
  await page.mouse.down();
  await expect.poll(() => thumbStyle(toggle, 'scale')).toBe('0.82 1');
  expect(await toggle.boundingBox()).toEqual(bounds);
  await page.mouse.up();
  await expect(toggle).toBeChecked();
  await expect.poll(() => thumbStyle(toggle, 'transform')).toBe('matrix(1, 0, 0, 1, 18, 0)');
  await stage.evaluate(element => element.setAttribute('dir', 'rtl'));
  await toggle.press('Space');
  await toggle.press('Space');
  await expect(toggle).toBeChecked();
  await expect(toggle).toBeFocused();
  await expect.poll(() => thumbStyle(toggle, 'transform')).toBe('matrix(1, 0, 0, 1, -18, 0)');
});

test('default Switch keeps its round thumb and Fold honors both motion controls', async ({ page }) => {
  await page.goto('/#/switch');
  const base = page.locator('.playground').getByRole('switch');
  await expect.poll(() => thumbStyle(base, 'clip-path')).toBe('none');
  await page.goto(gallery);
  const stage = page.getByRole('region', { name: 'Oddmash Fold' });
  const toggle = stage.getByRole('switch');
  await expect.poll(() => thumbStyle(toggle, 'clip-path')).toContain('polygon(');
  await expect.poll(() => thumbStyle(toggle, 'transition-duration')).toContain('0.24s');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await toggle.press('Space');
  await expect(toggle).toBeChecked();
  await expect.poll(() => thumbStyle(toggle, 'transition-duration')).toBe('0s');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await toggle.evaluate(element => element.parentElement?.setAttribute('data-om-motion', 'none'));
  await toggle.press('Space');
  await expect(toggle).not.toBeChecked();
  await expect.poll(() => thumbStyle(toggle, 'transition-duration')).toBe('0s');
});

test('Fold shows the check only for a confirmed clipboard write and keeps status accessible', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: () => new Promise<void>((resolve, reject) => {
          window.addEventListener('test-copy-success', () => resolve(), { once: true });
          window.addEventListener('test-copy-error', () => reject(new Error('denied')), { once: true });
        }),
      },
    });
  });
  await page.goto(gallery);
  const stage = page.getByRole('region', { name: 'Oddmash Fold' });
  const button = stage.locator('.gallery-fold-stages').getByRole('button');
  const mark = button.locator('svg');
  const path = mark.locator('path');
  const copyIcon = 'M4 10H2.5V3H10V4.5M6 6h7.5v7.5H6z';
  await expect(path).toHaveAttribute('d', copyIcon);
  const restingWidth = (await button.boundingBox())!.width;
  await button.press('Enter');
  await expect(button).toHaveAttribute('aria-busy', 'true');
  expect((await button.boundingBox())!.width).toBe(restingWidth);
  await expect(path).toHaveAttribute('d', copyIcon);
  await page.evaluate(() => window.dispatchEvent(new Event('test-copy-success')));
  await expect(button).toHaveAttribute('data-copy-state', 'copied');
  expect((await button.boundingBox())!.width).toBe(restingWidth);
  await expect(path).toHaveAttribute('d', 'm3 8 3 3 7-7');
  await expect(mark).toHaveCSS('animation-name', 'om-fold-confirm');
  await expect(stage.locator('.gallery-fold-stages').getByRole('status')).toHaveText('Copied');
  await expect(button).toBeFocused();

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(mark).toHaveCSS('animation-name', 'none');
  await expect(path).toHaveAttribute('d', 'm3 8 3 3 7-7');
  await button.press('Enter');
  await expect(button).toHaveAttribute('aria-busy', 'true');
  await page.evaluate(() => window.dispatchEvent(new Event('test-copy-error')));
  await expect(button).toHaveAttribute('data-copy-state', 'error');
  await expect(path).toHaveAttribute('d', copyIcon);
  await expect(stage.locator('.gallery-fold-stages').getByRole('status')).toHaveText('Could not copy. Try again.');
});

test.describe('Fold on a narrow touch viewport', () => {
  test.use({ viewport: { width: 320, height: 720 }, hasTouch: true });

  test('works by touch in both themes without horizontal overflow', async ({ page }) => {
    for (const theme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme: theme === 'dark' ? 'dark' : 'light' });
      await page.goto(`/?preview-theme=${theme}#/motion-gallery`);
      await expect(page.locator('html')).toHaveAttribute('data-om-theme', theme);
      const stage = page.getByRole('region', { name: 'Oddmash Fold' });
      const toggle = stage.getByRole('switch');
      await expect(toggle).not.toBeChecked();
      await toggle.tap();
      await expect(toggle).toBeChecked();
      expect(await stage.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
    }
  });
});

test('the pending clipboard state names the path in each locale', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => new Promise<void>(() => {}) },
    });
  });

  for (const [locale, pendingLabel] of [
    ['en', 'Copying path'],
    ['ko', '경로 복사 중'],
    ['ja', 'パスをコピー中'],
    ['zh-CN', '正在复制路径'],
  ]) {
    await page.goto(`/?lang=${locale}#/motion-gallery`);
    const button = page.locator('.gallery-fold-stages').getByRole('button');
    await button.press('Enter');
    await expect(button).toHaveAttribute('aria-busy', 'true');
    await expect(button).toHaveText(pendingLabel);
    await expect(button).toHaveAccessibleName(pendingLabel);
  }
});

test('the localized Fold guide reveals a package example at 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  for (const [locale, summary] of [
    ['en', 'Use Fold in your project'],
    ['ko', '프로젝트에 Fold 적용하기'],
    ['ja', 'プロジェクトで Fold を使う'],
    ['zh-CN', '在项目中使用 Fold'],
  ]) {
    await page.goto(`/?lang=${locale}#/motion-gallery`);
    const guide = page.locator('.gallery-fold-guide');
    await guide.getByText(summary, { exact: true }).press('Enter');
    const code = guide.getByRole('region');
    await expect(code).toBeVisible();
    await expect(code).toContainText('data-om-motion="fold"');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
});
