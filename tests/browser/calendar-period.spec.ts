import { expect, test } from '@playwright/test';

for (const viewport of [320, 1280]) {
  test(`localized Calendar periods stay intact in the guide and gallery at ${viewport}px`, async ({ page }) => {
    await page.setViewportSize({ width: viewport, height: 900 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const locale of ['en', 'ko', 'ja', 'zh-CN']) {
      for (const surface of ['overview', 'date-calendar']) {
        await page.goto(`/?lang=${locale}#/${surface}`);
        const calendar = page.locator(surface === 'overview'
          ? '[data-preview="date-calendar"] [data-gallery-stage] .om-date-calendar'
          : '.playground .preview .om-date-calendar');
        await calendar.scrollIntoViewIfNeeded();
        const month = calendar.locator('.om-date-calendar-period-label');
        const label = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', timeZone: 'UTC', calendar: 'gregory' }).format(new Date('2026-11-17T00:00:00Z'));
        await expect(calendar.getByRole('grid')).toHaveAccessibleName(label);
        expect(await month.count()).toBeGreaterThan(0);
        if (locale === 'ko') await expect(month.filter({ hasText: /^11월$/ })).toBeVisible();
        for (const piece of await month.all()) {
          await expect(piece).toHaveCSS('white-space', 'nowrap');
          expect(await piece.evaluate(element => {
            const range = document.createRange();
            range.selectNodeContents(element);
            const rects = Array.from(range.getClientRects());
            const header = element.closest('.om-date-calendar-header')!.getBoundingClientRect();
            return rects.length > 0 && rects.every(rect => Math.abs(rect.top - rects[0].top) < 1 &&
              rect.left >= header.left - 1 && rect.right <= header.right + 1);
          })).toBe(true);
        }
        const year = calendar.getByRole('combobox');
        await year.press('Enter');
        await expect(calendar.getByRole('listbox')).toBeVisible();
        await year.press('ArrowDown');
        await year.press('Enter');
        await expect(year).toBeFocused();
        const nextPeriod = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', timeZone: 'UTC', calendar: 'gregory' }).format(new Date('2027-11-17T00:00:00Z'));
        await expect(calendar.getByRole('grid')).toHaveAccessibleName(nextPeriod);
      }
    }
  });
}
