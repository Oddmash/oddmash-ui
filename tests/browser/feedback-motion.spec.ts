import { expect, test } from '@playwright/test';

test('a loading toast icon pauses offscreen without changing its live status', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#/toast');
  const preview = page.locator('.playground .preview');
  await preview.getByRole('combobox', { name: 'Notification tone' }).click();
  await page.getByRole('option', { name: 'Loading', exact: true }).click();
  const trigger = preview.getByRole('button', { name: 'Show toast' });
  await trigger.click();
  const icon = preview.locator('[data-icon="loading"]');
  const status = preview.getByRole('status');
  await icon.evaluate(element => element.scrollIntoView({ block: 'center' }));
  await expect(icon).toHaveCSS('animation-play-state', 'running');
  await icon.evaluate(element => {
    (element.closest('.om-toast') as HTMLElement).style.insetBlockStart = '200vh';
  });
  await expect(icon).toHaveCSS('animation-play-state', 'paused');
  await expect(status).toContainText('Saving project');
  await icon.evaluate(element => {
    (element.closest('.om-toast') as HTMLElement).style.removeProperty('inset-block-start');
  });
  await expect(icon).toHaveCSS('animation-play-state', 'running');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(icon).toHaveCSS('animation-name', 'none');
  const dismiss = preview.getByRole('button', { name: 'Dismiss notification' });
  await dismiss.press('Enter');
  await expect(trigger).toBeFocused();
  await expect(icon).toHaveCount(0);
});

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

test('spinner uses the latest visibility event in an observer batch', async ({ page }) => {
  await page.addInitScript(() => {
    const NativeObserver = window.IntersectionObserver;
    class BatchedObserver extends NativeObserver {
      constructor(private callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
        super(callback, options);
      }
      override observe(element: Element) {
        if (!element.classList.contains('om-spinner')) {
          super.observe(element);
          return;
        }
        element.addEventListener('batch-visibility', event => {
          const visible = (event as CustomEvent<boolean>).detail;
          this.callback([
            { isIntersecting: !visible } as IntersectionObserverEntry,
            { isIntersecting: visible } as IntersectionObserverEntry,
          ], this);
        });
      }
    }
    window.IntersectionObserver = BatchedObserver;
  });
  await page.goto('/#/spinner');
  const preview = page.locator('.playground .preview');
  await preview.getByRole('button', { name: 'Show loading state' }).click();
  const spinner = preview.locator('.om-spinner');
  await expect(spinner).toHaveAttribute('data-om-spinner-paused', '');
  await spinner.evaluate((element, visible) => element.dispatchEvent(new CustomEvent('batch-visibility', { detail: visible })), true);
  await expect(spinner).toHaveCSS('animation-play-state', 'running');
  await spinner.evaluate((element, visible) => element.dispatchEvent(new CustomEvent('batch-visibility', { detail: visible })), false);
  await expect(spinner).toHaveCSS('animation-play-state', 'paused');
});
