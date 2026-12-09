import { expect, test } from '@playwright/test';
import { chooseDocsTheme } from './docs-test-helpers';
import { tabToAllControls } from './keyboard';

for (const width of [320, 1200]) {
  test(`docs code copy has a usable target at ${width}px in both themes`, async ({ page, browserName }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: async () => { throw new DOMException('Denied', 'NotAllowedError'); } },
      });
    });
    await page.goto('/#/button');
    for (const theme of ['light', 'dark']) {
      if (theme === 'dark') await page.reload();
      await chooseDocsTheme(page, theme === 'dark' ? 'Dark' : 'Light');
      const playground = page.locator('.playground');
      const codeTab = playground.getByRole('tab', { name: 'Code', exact: true });
      await codeTab.click();
      const copy = playground.locator('.om-clipboard-button');
      await expect(copy).toHaveAccessibleName('Copy code');
      const rect = await copy.boundingBox();
      // Native viewport gutters can introduce subpixel rounding in Firefox.
      expect(rect?.width).toBeGreaterThanOrEqual(44 - 0.001);
      expect(rect?.height).toBeGreaterThanOrEqual(44 - 0.001);
      await codeTab.press(tabToAllControls(browserName));
      const expand = playground.getByRole('button', { name: 'Expand preview' });
      await expect(expand).toBeFocused();
      await expand.press(tabToAllControls(browserName));
      const panel = playground.getByRole('tabpanel', { name: 'Code' });
      await expect(panel).toBeFocused();
      await panel.press(tabToAllControls(browserName));
      await expect(copy).toBeFocused();
      await expect(copy).toHaveCSS('outline-style', 'solid');
      await page.keyboard.press('Enter');
      await expect(copy).toHaveAccessibleName('Select the code to copy');
      await expect(copy).toBeFocused();
      await expect(playground.getByRole('status')).toHaveText('Select the code to copy');
      await expect(playground.locator('pre')).toContainText('Create project');
    }
  });
}
