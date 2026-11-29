import { expect, test } from '@playwright/test';

test('localized UI navigation leads to live Mobile examples and six static guides', async ({ page, request }) => {
  await page.goto('/?lang=ko#/mobile-interactions');
  await expect(page.getByRole('heading', { name: '모바일 인터랙션' })).toBeVisible();
  const guides = page.locator('#mobile-guides + ul a');
  await expect(guides).toHaveCount(6);
  for (const guide of await guides.all()) {
    const href = await guide.getAttribute('href');
    expect(href).toMatch(/^\.\/mobile\/guide\/[a-z-]+\/$/);
    const result = await request.get(href!);
    expect(result.ok()).toBe(true);
    expect(await result.text()).toContain('View Markdown source');
  }
  await page.getByRole('link', { name: 'Mobile 예제 6개 실행하기' }).click();
  await expect(page.locator('#components')).toBeVisible();
  for (const title of ['Bottom Sheet', 'Adaptive Dialog', 'Swipe Action', 'Pull to Refresh', 'Action Sheet', 'Bottom Navigation']) {
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
  }
  const index = await request.get('/mobile/llms.txt');
  expect(index.ok()).toBe(true);
  expect(await index.text()).toContain('oddmash-ui/mobile/docs/components/bottom-sheet.md');
});
