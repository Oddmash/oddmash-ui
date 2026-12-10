import { expect, test } from '@playwright/test';

for (const [id, yearCount, segmentCount] of [
  ['date-select', 2, 9],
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

test('date-only input omits time controls and supports a consumer-owned clear action at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/?lang=en#/date-select');
  const preview = page.getByRole('tabpanel', { name: 'Preview' });
  const date = preview.getByRole('group', { name: 'Date only' });
  const dateTime = preview.getByRole('group', { name: 'Date and time' });
  const reset = preview.getByRole('button', { name: 'Reset date filter' });
  await expect(date.getByRole('combobox')).toHaveCount(3);
  await expect(date.getByRole('button')).toHaveCount(0);
  await expect(dateTime.getByRole('combobox')).toHaveCount(6);
  await expect(dateTime.getByRole('button', { name: 'Clear date and time' })).toBeVisible();
  await reset.press('Enter');
  await expect(date.getByRole('combobox', { name: 'Year' })).toHaveValue('');
  await expect(dateTime.getByRole('combobox', { name: 'Year' })).toHaveValue('2026');
  await expect(reset).toBeDisabled();
  await expect(reset).toBeFocused();
  await date.getByRole('combobox', { name: 'Year' }).selectOption('2027');
  await expect(reset).toBeEnabled();
  expect(await preview.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
  await page.getByRole('tab', { name: 'Code', exact: true }).click();
  const code = page.getByRole('tabpanel', { name: 'Code' });
  await expect(code).toContainText('mode="date"');
  await expect(code).toContainText('showClear={false}');
  await page.getByRole('tab', { name: 'Preview', exact: true }).click();
  await expect(date.getByRole('combobox', { name: 'Year' })).toHaveValue('2027');
});
