import { expect, test } from '@playwright/test';

test('the provider gallery queues independent notifications from keyboard actions', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/overview');
  const provider = page.locator('.gallery-sample[data-preview="toast-provider"]');
  await provider.getByRole('button', { name: 'Show saved notification' }).press('Enter');
  const error = provider.getByRole('button', { name: 'Show error notification' });
  await error.press('Enter');
  await expect(error).toBeFocused();
  const viewport = provider.getByTestId('managed-toast-viewport');
  await expect(viewport.getByText('Project saved', { exact: true })).toBeVisible();
  await expect(viewport.getByText('Save failed', { exact: true })).toBeVisible();
  expect(await provider.evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
});
