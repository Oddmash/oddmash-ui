import { expect, test } from '@playwright/test';

for (const [id, yearCount, segmentCount] of [
  ['date-select', 1, 6],
  ['date-picker', 1, 3],
  ['date-range-picker', 2, 6],
] as const) {
  test(`${id} guide uses the same year bounds in Preview and Code`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(`/?lang=en#/${id}`);
    const preview = page.getByRole('tabpanel', { name: 'Preview' });
    await expect(preview.getByRole('combobox')).toHaveCount(segmentCount);
    const years = preview.getByRole('combobox', { name: 'Year', exact: true });
    await expect(years).toHaveCount(yearCount);
    for (const year of await years.all()) {
      await expect(year.locator('option:not(:disabled)')).toHaveText(['2025', '2026', '2027']);
    }
    await page.getByRole('tab', { name: 'Code', exact: true }).click();
    await expect(page.getByRole('tabpanel', { name: 'Code' }))
      .toContainText('minYear={2025} maxYear={2027}');
  });
}
