import { expect, test } from '@playwright/test';
import { chooseDocsTheme } from './docs-test-helpers';
import { tabToAllControls } from './keyboard';

for (const theme of ['Light', 'Dark'] as const) {
  test(`${theme} selected Radio and Pagination retain a separate keyboard outline`, async ({ page, browserName }) => {
    await page.setViewportSize({ width: 320, height: 780 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/?lang=en#/radio');
    await chooseDocsTheme(page, theme);
    const preview = page.locator('.playground .preview');
    const radio = preview.locator('input[type="radio"]:checked');
    const tab = tabToAllControls(browserName);
    await page.getByRole('button', { name: 'Expand preview' }).press(tab);
    await page.keyboard.press(tab);
    await expect(radio).toBeFocused();
    await expect(radio).toHaveCSS('outline-style', 'solid');
    await expect(radio).toHaveCSS('outline-offset', '2px');
    await radio.press('ArrowRight');
    await expect(radio).toBeFocused();
    await expect(radio).toBeChecked();
    await expect(radio).toHaveCSS('outline-offset', '2px');

    await page.goto('/?lang=en#/pagination');
    const pageButton = preview.getByRole('button', { name: 'Page 3' });
    await page.getByRole('button', { name: 'Expand preview' }).press(tab);
    for (let index = 0; index < 3; index++) await page.keyboard.press(tab);
    await expect(pageButton).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(pageButton).toHaveAttribute('aria-current', 'page');
    await expect(pageButton).toBeFocused();
    await expect(pageButton).toHaveCSS('outline-style', 'solid');
    await expect(pageButton).toHaveCSS('outline-offset', '2px');
    await page.emulateMedia({ forcedColors: 'active' });
    await expect(pageButton).toHaveCSS('outline-style', 'solid');
    await expect(pageButton).toHaveCSS('outline-offset', '2px');
  });
}
