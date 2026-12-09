import { expect, test, type Locator } from '@playwright/test';
import { chooseDocsTheme } from './docs-test-helpers';
import { tabToAllControls } from './keyboard';

async function expectFocusOutline(control: Locator) {
  await expect(control).toBeFocused();
  await expect(control).toHaveCSS('outline-style', 'solid');
  await expect(control).toHaveCSS('outline-offset', '2px');
  await expect(control).toHaveCSS('outline-width', '2px');
}

for (const theme of ['Light', 'Dark'] as const) {
  for (const id of ['slider', 'accordion', 'breadcrumbs', 'toast'] as const) {
    test(`${theme} ${id} has visible keyboard focus in standard and forced colors`, async ({ page, browserName }) => {
      await page.setViewportSize({ width: 320, height: 780 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(`/?lang=en#/${id}`);
      await chooseDocsTheme(page, theme);
      const preview = page.getByRole('tabpanel', { name: 'Preview' });
      const controls = {
        slider: preview.getByRole('slider', { name: 'Width' }),
        accordion: preview.getByText('Keyboard shortcuts', { exact: true }),
        breadcrumbs: preview.getByRole('button', { name: 'Overview', exact: true }),
        toast: page.getByRole('button', { name: 'Dismiss notification' }),
      };
      const tab = tabToAllControls(browserName);
      if (id === 'toast') {
        await preview.getByRole('button', { name: 'Show toast' }).press('Enter');
      }
      const control = controls[id];
      const size = await control.evaluate(element => [element.clientWidth, element.clientHeight]);
      if (id !== 'toast') await page.getByRole('button', { name: 'Expand preview' }).press(tab);
      await page.keyboard.press(tab);
      await expectFocusOutline(control);
      await expect(control).toHaveCSS('outline-color', await control.evaluate((element) =>
        getComputedStyle(element.closest('.preview') ?? document.body).color));
      expect(await control.evaluate(element => [element.clientWidth, element.clientHeight])).toEqual(size);
      await page.emulateMedia({ forcedColors: 'active' });
      await expectFocusOutline(control);
    });
  }
}
