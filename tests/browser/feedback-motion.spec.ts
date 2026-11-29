import { expect, test } from '@playwright/test';

test('spinner pauses outside the viewport without changing its status', async ({ page }) => {
  await page.goto('/#/spinner');
  const preview = page.locator('.playground .preview');
  await preview.getByRole('button', { name: 'Show loading state' }).click();
  const spinner = preview.locator('.om-spinner');
  await spinner.evaluate(element => element.scrollIntoView({ block: 'center' }));
  await expect(spinner).toHaveCSS('animation-play-state', 'running');
  await spinner.evaluate(element => { element.style.position = 'relative'; element.style.insetBlockStart = '200vh'; });
  await expect(spinner).toHaveCSS('animation-play-state', 'paused');
  await expect(preview.getByRole('status')).toContainText('Connecting to inspector');
  await spinner.evaluate(element => { element.style.removeProperty('inset-block-start'); element.style.removeProperty('position'); });
  await expect(spinner).toHaveCSS('animation-play-state', 'running');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(spinner).toHaveCSS('animation-name', 'none');
});
