import { expect, test, type Locator } from '@playwright/test';

const name = 'Capture keyboard events';

const watchChanges = (control: Locator) => control.evaluate((input: HTMLInputElement) => {
  input.dataset.changes = '';
  input.addEventListener('change', () => {
    input.dataset.changes += input.checked ? '1' : '0';
  });
});

for (const surface of ['guide', 'gallery'] as const) {
  test(`Checkbox label, square and surrounding space on the ${surface}`, async ({ page }) => {
    await page.goto(surface === 'guide' ? '/#/checkbox' : '/#/overview');
    const preview = surface === 'guide'
      ? page.locator('.playground .preview')
      : page.locator('.gallery-sample[data-preview="checkbox"]');
    if (surface === 'gallery') {
      await preview.scrollIntoViewIfNeeded();
      await expect(preview.getByRole('button', { name: 'Try it — Checkbox' })).toHaveCount(0);
      await preview.getByRole('button', { name: 'Pause Checkbox preview' }).click();
    }
    const control = preview.getByRole('checkbox', { name });
    const label = preview.getByText(name, { exact: true });
    const initial = await control.isChecked();
    const expected = initial ? '010' : '101';
    await watchChanges(control);
    await label.hover();
    await expect(label).toHaveCSS('cursor', 'pointer');
    const bounds = (await label.locator('..').boundingBox())!;
    await page.mouse.move(bounds.x + bounds.width + 4, bounds.y + bounds.height / 2);
    expect(await page.evaluate(({ x, y }) =>
      getComputedStyle(document.elementFromPoint(x, y)!).cursor,
    { x: bounds.x + bounds.width + 4, y: bounds.y + bounds.height / 2 })).not.toBe('pointer');

    await label.click();
    await expect(control).toBeChecked({ checked: !initial });
    await control.click();
    await expect(control).toBeChecked({ checked: initial });
    await page.mouse.click(bounds.x + bounds.width + 4, bounds.y + bounds.height / 2);
    await expect(control).toHaveAttribute('data-changes', expected.slice(0, 2));

    await control.focus();
    await control.press('Space');
    await expect(control).toBeFocused();
    await expect(control).toHaveAttribute('data-changes', expected);

    await control.evaluate((input: HTMLInputElement) => { input.disabled = true; });
    await expect(control).toBeDisabled();
    await expect(label).toHaveCSS('cursor', 'not-allowed');
    const disabledLabel = (await label.boundingBox())!;
    await page.mouse.click(disabledLabel.x + disabledLabel.width / 2, disabledLabel.y + disabledLabel.height / 2);
    await expect(control).toHaveAttribute('data-changes', expected);
  });
}

test.describe('emulated touch', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 750 } });

  test('Checkbox label and square each toggle once', async ({ page }) => {
    await page.goto('/#/checkbox');
    const preview = page.locator('.playground .preview');
    const control = preview.getByRole('checkbox', { name });
    const label = preview.getByText(name, { exact: true });
    await watchChanges(control);
    await label.tap();
    await expect(control).toHaveAttribute('data-changes', '0');
    await control.tap();
    await expect(control).toHaveAttribute('data-changes', '01');
    const bounds = (await label.locator('..').boundingBox())!;
    // Allow native touch target adjustment and stay inside the preview, away from its label.
    const blank = { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height + 28 };
    expect(await page.evaluate(({ x, y }) => {
      const hit = document.elementFromPoint(x, y);
      return Boolean(hit?.closest('.preview')) && !hit?.closest('label');
    }, blank)).toBe(true);
    await page.touchscreen.tap(blank.x, blank.y);
    await expect(control).toHaveAttribute('data-changes', '01');
  });
});

test('Checkbox paints both transition directions independently of native state', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#/checkbox');
  const control = page.locator('.playground .preview').getByRole('checkbox', { name });
  await expect(control).toBeChecked();

  const expectTransition = async (checked: boolean) => {
    await control.evaluate((input: HTMLInputElement) => {
      input.addEventListener('change', () => {
        input.dataset.committed = String(input.checked);
        let remaining = 30;
        const observe = () => {
          const opacity = Number(getComputedStyle(input, '::before').opacity);
          if (opacity > 0 && opacity < 1) input.dataset.intermediate = 'true';
          else if (--remaining > 0) requestAnimationFrame(observe);
        };
        input.dataset.intermediate = 'false';
        requestAnimationFrame(observe);
      }, { once: true });
    });
    await control.press('Space');
    await expect(control).toHaveAttribute('data-committed', String(checked));
    await expect(control).toHaveAttribute('data-intermediate', 'true');
    await expect.poll(() => control.evaluate(input =>
      getComputedStyle(input, '::before').opacity)).toBe(checked ? '1' : '0');
    await expect(control).toBeFocused();
  };

  await expectTransition(false);
  await expectTransition(true);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await control.press('Space');
  await expect(control).not.toBeChecked();
  expect(await control.evaluate(input => getComputedStyle(input, '::before').opacity)).toBe('0');
  expect(await control.evaluate(input => getComputedStyle(input, '::before').transitionDuration)).toBe('0s');

  await control.evaluate((input: HTMLInputElement) => { input.indeterminate = true; });
  expect(await control.evaluate(input => getComputedStyle(input, '::before').opacity)).toBe('1');
  expect(await control.evaluate(input => getComputedStyle(input, '::before').clipPath)).toContain('94% 42%');

  await page.emulateMedia({ forcedColors: 'active' });
  if (await page.evaluate(() => matchMedia('(forced-colors: active)').matches)) {
    await expect(control).toHaveCSS('appearance', 'auto');
    await expect(control).toHaveCSS('outline-style', 'solid');
  }
});
