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
