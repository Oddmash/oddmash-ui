import { expect, test } from '@playwright/test';

test('opted-in progress interpolates while preserving native values and reversal', async ({ page }) => {
  await page.goto('/#/progress');
  const preview = page.locator('.playground .preview');
  await preview.getByRole('button', { name: 'Show loading state' }).click();
  const progress = preview.getByRole('progressbar', { name: 'Exporting events (65%)' });
  const values = await progress.evaluate(async (element: HTMLProgressElement) => {
    const fill = () => Number.parseFloat(getComputedStyle(element).backgroundSize);
    const transition = () => {
      fill();
      return element.getAnimations().find(
        (animation): animation is CSSTransition =>
          animation instanceof CSSTransition && animation.transitionProperty === 'background-size',
      );
    };

    const initial = fill();
    element.value = 90;
    await Promise.resolve();
    const first = transition();
    if (!first) throw new Error('Expected a progress fill transition');
    first.currentTime = Number(first.effect?.getTiming().duration) / 2;
    const intermediate = fill();
    const nativeAtIncrease = element.position;

    element.value = 30;
    await Promise.resolve();
    const reversal = transition();
    if (!reversal || reversal === first) throw new Error('Expected an interrupted progress transition');
    reversal.currentTime = 0;
    const reversalStart = fill();
    const nativeAtReversal = element.position;
    reversal.finish();
    const final = fill();
    return { initial, intermediate, nativeAtIncrease, reversalStart, nativeAtReversal, final };
  });

  expect(values.initial).toBe(65);
  expect(values.intermediate).toBeGreaterThan(65);
  expect(values.intermediate).toBeLessThan(90);
  expect(values.nativeAtIncrease).toBe(0.9);
  expect(values.reversalStart).toBeCloseTo(values.intermediate, 2);
  expect(values.nativeAtReversal).toBe(0.3);
  expect(values.final).toBe(30);
});

test('progress keeps its native appearance for indeterminate and motion preferences', async ({ page }) => {
  await page.goto('/#/progress');
  const preview = page.locator('.playground .preview');
  await preview.getByRole('button', { name: 'Show loading state' }).click();
  const progress = preview.getByRole('progressbar');
  await expect(progress).not.toHaveCSS('background-image', 'none');

  await progress.evaluate(element => element.removeAttribute('data-om-progress-motion'));
  await expect(progress).toHaveCSS('background-image', 'none');
  await progress.evaluate(element => element.setAttribute('data-om-progress-motion', ''));

  await progress.evaluate((element: HTMLProgressElement) => element.removeAttribute('value'));
  await expect(progress).toHaveJSProperty('position', -1);
  await expect(progress).toHaveCSS('background-image', 'none');

  await progress.evaluate((element: HTMLProgressElement) => {
    element.max = 0.5;
    element.value = 0.25;
  });
  await expect(progress).toHaveJSProperty('position', 0.5);
  await expect(progress).toHaveCSS('background-size', '50% 100%');

  await progress.evaluate((element: HTMLProgressElement) => element.setAttribute('value', '2'));
  await expect(progress).toHaveJSProperty('position', 1);
  await expect(progress).toHaveCSS('background-size', '100% 100%');

  await progress.evaluate((element: HTMLProgressElement) => {
    element.max = 1e-17;
    element.value = 5e-18;
  });
  await expect(progress).toHaveJSProperty('position', 0.5);
  await expect(progress).toHaveCSS('background-size', '50% 100%');

  await progress.evaluate(element => element.parentElement?.setAttribute('data-om-motion', 'none'));
  await expect(progress).toHaveCSS('background-image', 'none');
  await progress.evaluate(element => element.parentElement?.removeAttribute('data-om-motion'));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(progress).toHaveCSS('background-image', 'none');

  await page.emulateMedia({ reducedMotion: 'no-preference', forcedColors: 'active' });
  await expect(progress).toHaveCSS('background-image', 'none');
});
