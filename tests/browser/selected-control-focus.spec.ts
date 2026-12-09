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
    const radio = preview.getByRole('radio', { name: 'Newest first' });
    const otherRadio = preview.getByRole('radio', { name: 'Oldest first' });
    const tab = tabToAllControls(browserName);
    await page.getByRole('button', { name: 'Expand preview' }).press(tab);
    await page.keyboard.press(tab);
    await expect(radio).toBeFocused();
    await expect(radio).toHaveCSS('outline-style', 'solid');
    await expect(radio).toHaveCSS('outline-offset', '2px');
    await page.keyboard.press('ArrowRight');
    await expect(radio).not.toBeChecked();
    await expect(otherRadio).toBeFocused();
    await expect(otherRadio).toBeChecked();
    await expect(otherRadio).toHaveCSS('outline-style', 'solid');
    await expect(otherRadio).toHaveCSS('outline-offset', '2px');
    await page.emulateMedia({ forcedColors: 'active' });
    await expect(otherRadio).toHaveCSS('outline-style', 'solid');
    await expect(otherRadio).toHaveCSS('outline-offset', '2px');
    await page.emulateMedia({ forcedColors: 'none' });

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

    await preview.locator('.om-pagination').evaluate(element => {
      element.querySelector('[aria-current="page"]')?.removeAttribute('aria-current');
      const link = element.ownerDocument.createElement('a');
      link.href = '#page-4';
      link.textContent = 'Page 4';
      link.setAttribute('aria-current', 'page');
      element.append(link);
    });
    await page.keyboard.press(tab);
    const pageLink = preview.getByRole('link', { name: 'Page 4' });
    await expect(pageLink).toBeFocused();
    await expect(pageLink).toHaveCSS('outline-style', 'solid');
    await expect(pageLink).toHaveCSS('outline-offset', '2px');
  });
}
