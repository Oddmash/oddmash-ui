import { expect, test } from '@playwright/test';
import { chooseDocsTheme } from './docs-test-helpers';
import { tabToAllControls } from './keyboard';

for (const theme of ['Light', 'Dark'] as const) {
  test(`${theme} Textarea, Select and native date fields keep an exterior focus outline`, async ({ page, browserName }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    const tab = tabToAllControls(browserName);
    const preview = page.locator('.playground .preview');
    const enterPreview = async () => {
      await page.getByRole('button', { name: 'Expand preview' }).press(tab);
      await page.keyboard.press(tab);
    };

    await page.goto('/?lang=en#/textarea');
    await chooseDocsTheme(page, theme);
    const textarea = preview.getByRole('textbox', { name: 'Release notes' });
    await enterPreview();
    await expect(textarea).toBeFocused();
    await expect(textarea).toHaveCSS('outline-style', 'solid');
    await expect(textarea).toHaveCSS('outline-offset', '2px');
    const validBorder = await textarea.evaluate(element => getComputedStyle(element).borderTopColor);
    await textarea.evaluate(element => element.setAttribute('aria-invalid', 'true'));
    await expect(textarea).not.toHaveCSS('border-top-color', validBorder);
    await expect(textarea).toHaveCSS('outline-offset', '2px');
    await page.emulateMedia({ forcedColors: 'active' });
    await expect(textarea).toHaveCSS('border-top-style', 'dashed');
    await expect(textarea).toHaveCSS('outline-style', 'solid');
    await expect(textarea).toHaveCSS('outline-offset', '2px');
    await page.emulateMedia({ forcedColors: 'none' });

    await page.goto('/?lang=en#/select');
    const select = preview.getByRole('combobox', { name: 'Environment' });
    await enterPreview();
    await expect(select).toBeFocused();
    await expect(select).toHaveCSS('outline-offset', '2px');
    await page.keyboard.press('Enter');
    await expect(preview.getByRole('listbox')).toBeVisible();
    await expect(preview.getByRole('option', { name: 'Preview' })).toBeDisabled();
    await page.keyboard.press('Escape');
    await expect(preview.getByRole('listbox')).toBeHidden();
    await expect(select).toBeFocused();
    await expect(select).toHaveCSS('outline-offset', '2px');
    await select.evaluate(element => element.setAttribute('aria-invalid', 'true'));
    await page.emulateMedia({ forcedColors: 'active' });
    await expect(select).toHaveCSS('border-top-style', 'dashed');
    await expect(select).toHaveCSS('outline-style', 'solid');
    await expect(select).toHaveCSS('outline-offset', '2px');
    await page.emulateMedia({ forcedColors: 'none' });

    await page.goto('/?lang=en#/date-picker');
    const year = preview.getByRole('combobox', { name: 'Year' });
    await enterPreview();
    await expect(year).toBeFocused();
    await expect(year).toHaveCSS('outline-offset', '2px');
    await expect(year).toHaveValue('2026');
    await page.emulateMedia({ forcedColors: 'active' });
    await expect(year).toHaveCSS('outline-style', 'solid');
    await expect(year).toHaveCSS('outline-offset', '2px');
  });
}
