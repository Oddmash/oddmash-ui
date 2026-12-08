import { expect, test } from '@playwright/test';

test('the Tooltip guide exposes both its React imports and static HTML example', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/?lang=en#/tooltip');
  await page.getByRole('button', { name: 'Code', exact: true }).click();
  await expect(page.getByRole('region', { name: 'Example.tsx code' })).toContainText("import { Tooltip, Button } from '@oddmash/ui';");

  const sections = page.getByRole('navigation', { name: 'Component guide sections' });
  await sections.getByRole('button', { name: 'Static HTML tooltip' }).press('Enter');
  await expect(page.getByRole('heading', { name: 'Static HTML tooltip' })).toBeFocused();
  await expect(page.getByRole('region', { name: 'Example.html code' })).toContainText('@oddmash/ui/tooltip-controller');
});

test('API reference rows and headers remain readable at narrow widths', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/?lang=en#/select');
  const table = page.getByRole('table', { name: 'API reference' });
  await expect(table.getByRole('columnheader')).toHaveCount(3);
  await expect(table.getByRole('rowheader', { name: 'options', exact: true })).toBeVisible();
  expect(await table.evaluate((element) => element.scrollWidth <= element.parentElement!.clientWidth + 1)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
