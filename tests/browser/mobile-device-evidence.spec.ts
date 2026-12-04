import { devices, expect, test } from '@playwright/test';

const phones = { chromium: devices['Pixel 7'], webkit: devices['iPhone 14'] };

test.describe('mobile browser emulation', () => {
  test.skip(({ browserName }) => browserName === 'firefox', 'Firefox does not support Playwright mobile viewport emulation.');
  test.use({
    isMobile: true,
    hasTouch: true,
    userAgent: async ({ browserName }, use) => await use((browserName === 'webkit' ? phones.webkit : phones.chromium).userAgent),
    viewport: async ({ browserName }, use) => await use((browserName === 'webkit' ? phones.webkit : phones.chromium).viewport),
    deviceScaleFactor: async ({ browserName }, use) => await use((browserName === 'webkit' ? phones.webkit : phones.chromium).deviceScaleFactor),
  });

  test('Slider trusted track taps keep the accessible value and fill in sync', async ({ page }) => {
    await page.goto('/?lang=en#/slider');
    // Give the two parts distinct known colors without changing the fill rule under test.
    await page.addStyleTag({ content: `.om-slider {
      --om-semantic-color-action: rgb(215 35 70);
      --om-semantic-color-muted: rgb(32 44 160);
      --om-semantic-color-surface: rgb(32 44 160);
    }` });
    const filled = [215, 35, 70, 255];
    const unfilled = [32, 44, 160, 255];
    const slider = page.getByRole('slider', { name: 'Width' });
    await expect(slider).toHaveValue('320');
    await slider.evaluate(element => {
      element.addEventListener('touchstart', event => {
        if (event.isTrusted) {
          const count = Number(element.getAttribute('data-test-trusted-touches'));
          element.setAttribute('data-test-trusted-touches', String(count + 1));
        }
      });
    });
    const box = await slider.boundingBox();
    if (!box) throw new Error('Slider has no rendered target');
    for (const [index, fraction] of [0.2, 0.8].entries()) {
      await slider.tap({ position: { x: box.width * fraction, y: box.height / 2 } });
      const value = Number(await slider.inputValue());
      if (fraction < 0.5) expect(value).toBeLessThan(320);
      else expect(value).toBeGreaterThan(350);
      await expect(slider).toHaveAttribute('data-test-trusted-touches', String(index + 1));
      await expect.poll(async () => {
        const fill = await slider.evaluate(element => parseFloat(getComputedStyle(element).getPropertyValue('--om-slider-progress')));
        return Math.abs(fill - (value - 100) / 5);
      }).toBeLessThan(0.01);
      const screenshot = await slider.screenshot({ animations: 'disabled', scale: 'css' });
      const fractions = [0.12, 0.5, 0.88];
      const pixels = await page.evaluate(async ({ png, fractions }) => {
        const image = new Image();
        image.src = `data:image/png;base64,${png}`;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = image.width;
        canvas.height = image.height;
        const context = canvas.getContext('2d')!;
        context.drawImage(image, 0, 0);
        return fractions.map(fraction => Array.from(context.getImageData(
          Math.floor(canvas.width * fraction), Math.floor(canvas.height / 2), 1, 1,
        ).data));
      }, { png: screenshot.toString('base64'), fractions });
      const progress = (value - 100) / 500;
      expect(pixels).toEqual(fractions.map(position => position < progress ? filled : unfilled));
    }
  });

  test('horizontal Slider touch drag updates the value without scrolling', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Uses Chromium touch input through CDP.');
    await page.goto('/?lang=en#/slider');
    const slider = page.getByRole('slider', { name: 'Width' });
    await slider.scrollIntoViewIfNeeded();
    const box = await slider.boundingBox();
    if (!box) throw new Error('Slider has no rendered target');
    const start = { x: box.x + box.width * 0.44, y: box.y + box.height / 2 };
    const scroll = await page.evaluate(() => [window.scrollX, window.scrollY]);
    const cdp = await page.context().newCDPSession(page);
    try {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [start] });
      for (const fraction of [0.55, 0.65, 0.75, 0.8]) {
        const point = { x: box.x + box.width * fraction, y: start.y };
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point] });
      }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } finally {
      await cdp.detach();
    }
    expect(Number(await slider.inputValue())).toBeGreaterThan(400);
    expect(await page.evaluate(() => [window.scrollX, window.scrollY])).toEqual(scroll);
  });

  test('touch-opened profile stays usable after portrait and landscape changes', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?lang=en#/mobile-interactions');
    const trigger = page.getByRole('button', { name: 'Edit profile' });
    await trigger.tap();
    const dialog = page.getByRole('dialog', { name: 'Edit profile' });
    const name = dialog.getByRole('textbox', { name: 'Name' });
    await expect(dialog).toBeVisible();
    await expect(dialog).not.toHaveClass(/om-centered/);
    await name.fill('Robin');
    const portrait = page.viewportSize();
    if (!portrait) throw new Error('Expected a phone viewport');
    await page.setViewportSize({ width: portrait.height, height: portrait.width });
    await expect(dialog).toHaveClass(/om-centered/);
    await expect(name).toHaveValue('Robin');
    await expect(name).toBeFocused();
    await page.setViewportSize(portrait);
    await expect(dialog).not.toHaveClass(/om-centered/);
    await expect(name).toHaveValue('Robin');
    await dialog.getByRole('button', { name: 'Done', exact: true }).tap();
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test('Korean refresh exposes a status on touch and retains keyboard focus on repeat', async ({ page }) => {
    await page.goto('/?lang=ko#/mobile-interactions');
    const refresh = page.locator('[data-mobile-example="pull-to-refresh"]');
    const trigger = refresh.getByRole('button');
    const status = refresh.getByRole('status');
    await expect(status).toBeAttached();
    await trigger.tap();
    await expect(status).toHaveText('새로고침 완료');
    await expect(refresh.getByText('버전 1')).toBeVisible();
    await trigger.focus();
    await trigger.press('Enter');
    await expect(refresh.getByText('버전 2')).toBeVisible();
    await expect(trigger).toBeFocused();
  });
});
