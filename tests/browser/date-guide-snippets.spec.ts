import { expect, test } from '@playwright/test';

for (const [id, yearCount, segmentCount] of [
  ['date-select', 1, 6],
  ['date-picker', 1, 3],
  ['date-range-picker', 2, 6],
] as const) {
  for (const [lang, width, previewLabel, yearLabel, codeLabel] of [
    ['en', 320, 'Preview', 'Year', 'Code'],
    ['ko', 1280, '미리보기', '연도', '코드'],
  ] as const) {
    test(`${id} guide uses the same year bounds in Preview and Code at ${width}px (${lang})`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`/?lang=${lang}#/${id}`);
      const preview = page.getByRole('tabpanel', { name: previewLabel });
      await expect(preview.getByRole('combobox')).toHaveCount(segmentCount);
      const years = preview.getByRole('combobox', { name: yearLabel, exact: true });
      await expect(years).toHaveCount(yearCount);
      for (const year of await years.all()) {
        await expect(year.locator('option:not(:disabled)')).toHaveText(['2025', '2026', '2027']);
      }
      await page.getByRole('tab', { name: codeLabel, exact: true }).click();
      await expect(page.getByRole('tabpanel', { name: codeLabel }))
        .toContainText('minYear={2025} maxYear={2027}');
    });
  }
}
