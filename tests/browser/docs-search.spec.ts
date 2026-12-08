import { expect, test } from '@playwright/test';

test('accepts localized aliases, route syntax, and nonadjacent terms without losing keyboard focus', async ({ page }) => {
  await page.goto('/?lang=ko#/overview');
  await page.getByRole('button', { name: '문서 검색' }).click();
  const dialog = page.getByRole('dialog', { name: '문서 검색' });
  const search = dialog.getByRole('combobox', { name: '문서 검색' });

  await search.fill('드롭다운'.normalize('NFD'));
  await expect(dialog.getByRole('option', { name: 'Select', exact: true })).toBeVisible();

  await search.fill('#/date_range-picker/');
  await expect(dialog.getByRole('option', { name: '기간 선택기', exact: true })).toBeVisible();

  await search.fill('does-not-exist-76461');
  await expect(dialog.getByRole('status')).toHaveText('검색 결과가 없습니다.');
  await expect(search).toBeFocused();
  await expect(search).not.toHaveAttribute('aria-activedescendant', /.+/);

  await search.fill('필터 타임라인');
  const timeline = dialog.getByRole('option', { name: '타임라인 필터', exact: true });
  await expect(timeline).toHaveAttribute('aria-selected', 'true');
  await expect(search).toBeFocused();
  await search.press('Enter');
  await expect(page).toHaveURL(/#\/timeline-filters$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ko');
  await expect(page.locator('#page-title')).toHaveText('타임라인 필터');
});

test('preserves distinct Mobile and web results and the Japanese guide URL', async ({ page }) => {
  await page.goto('/?lang=ja#/overview');
  await page.getByRole('button', { name: 'ドキュメントを検索' }).click();
  const dialog = page.getByRole('dialog', { name: 'ドキュメントを検索' });
  const search = dialog.getByRole('combobox', { name: 'ドキュメントを検索' });

  await search.fill('ＤＩＡＬＯＧ');
  await expect(dialog.getByRole('option', { name: 'Dialog', exact: true })).toBeVisible();
  await expect(dialog.getByRole('option', { name: '適応型ダイアログ', exact: true })).toBeVisible();
  await search.press('ArrowDown');
  await expect(search).toBeFocused();

  await search.fill('ＳＨＥＥＴ　 ＢＯＴＴＯＭ mobile');
  await expect(dialog.getByRole('option', { name: 'ボトムシート', exact: true })).toHaveAttribute('aria-selected', 'true');
  await expect(search).toBeFocused();
  await search.press('Enter');
  await expect(page).toHaveURL(/\/mobile\/guide\/ja\/bottom-sheet\/$/);
});
