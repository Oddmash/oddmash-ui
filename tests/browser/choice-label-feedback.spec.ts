import { expect, test } from '@playwright/test';

for (const [id, label] of [['radio', 'Oldest first'], ['switch', 'Capture interactions']] as const) {
  for (const surface of ['guide', 'gallery']) {
    test(`${id} label responds consistently in the ${surface}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(surface === 'guide' ? `/#/${id}` : '/#/overview');
      const region = page.locator(surface === 'guide' ? '.playground .preview' : `[data-preview="${id}"]`);
      const control = region.getByRole(id, { name: label, exact: true });
      const text = region.getByText(label, { exact: true });
      await text.scrollIntoViewIfNeeded();
      await expect(text).toHaveCSS('cursor', 'pointer');
      const initial = await control.isChecked();
      await text.click();
      await expect(control).toBeChecked({ checked: !initial });
      const bounds = (await text.locator('..').boundingBox())!;
      const blank = { x: bounds.x + bounds.width + 6, y: bounds.y + bounds.height / 2 };
      expect(await page.evaluate(({ x, y }) => !document.elementFromPoint(x, y)?.closest('label'), blank)).toBe(true);
      await page.mouse.click(blank.x, blank.y);
      await expect(control).toBeChecked({ checked: !initial });
      await control.press(id === 'radio' ? 'ArrowLeft' : 'Space');
      await expect(control).toBeChecked({ checked: initial });
    });
  }
}

test.describe('compact touch', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 750 } });

  test('localized Switch label is tappable and fits the preview, including the disabled cursor', async ({ page }) => {
    await page.goto('/?lang=ko#/switch');
    const preview = page.locator('.playground .preview');
    const toggle = preview.getByRole('switch');
    const label = preview.locator('label:has(.om-switch)');
    const text = label.locator('span').last();
    await expect(label).toHaveCSS('cursor', 'pointer');
    expect(await label.evaluate(element => {
      const preview = element.closest('.preview')!;
      const outer = preview.getBoundingClientRect();
      const box = element.getBoundingClientRect();
      const style = getComputedStyle(preview);
      const left = outer.left + preview.clientLeft + parseFloat(style.paddingLeft);
      const right = outer.left + preview.clientLeft + preview.clientWidth - parseFloat(style.paddingRight);
      return box.left >= left - 1 && box.right <= right + 1;
    })).toBe(true);
    await text.tap();
    await expect(toggle).not.toBeChecked();
    await toggle.evaluate((input: HTMLInputElement) => { input.disabled = true; });
    await expect(label).toHaveCSS('cursor', 'not-allowed');
  });
});
