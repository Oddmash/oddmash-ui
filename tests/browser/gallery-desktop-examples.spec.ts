import { expect, test } from '@playwright/test';

test('Tooltip demonstrates hover without opening the real tooltip until actual input', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/?lang=en#/overview');
  const sample = page.locator('[data-preview="tooltip"]');
  const trigger = sample.getByRole('link', { name: 'Reference' });
  await expect(trigger).toHaveAttribute('href', './reference/en/tooltip/');
  const cue = sample.locator('.gallery-tooltip-cue');
  await trigger.scrollIntoViewIfNeeded();
  await expect(cue).toBeVisible();
  await expect(cue).toHaveAttribute('aria-hidden', 'true');
  await expect(cue).toHaveCSS('pointer-events', 'none');
  await expect(sample.locator('.gallery-tooltip-cue-pointer')).toHaveCSS('animation-name', 'gallery-tooltip-pointer');
  await expect(sample.getByRole('tooltip')).toHaveCount(0);

  await trigger.hover();
  await expect(sample.getByRole('tooltip')).toHaveText('Open the original reference');
  await expect(cue).toBeHidden();
  await trigger.press('Escape');
  await expect(sample.getByRole('tooltip')).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await expect(page).toHaveURL(/#\/overview$/);
});

test('Skeleton keeps its geometry and never announces a fake completion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.install();
  await page.goto('/?lang=en#/overview');
  const sample = page.locator('[data-preview="skeleton"]');
  const shape = sample.locator('.gallery-skeleton-avatar');
  await shape.scrollIntoViewIfNeeded();
  await expect(shape).toHaveCSS('animation-iteration-count', 'infinite');
  await page.evaluate(async () => { await document.fonts.ready; });
  const bounds = await shape.boundingBox();
  await page.clock.fastForward(6000);
  await expect(shape).toBeVisible();
  expect(await shape.boundingBox()).toEqual(bounds);
  await expect(sample.getByRole('status')).toHaveCount(0);
  await expect(sample.getByText('Loading placeholder')).toBeVisible();
  await expect(sample.getByRole('button', { name: 'Show loading state' })).toHaveCount(0);
  await sample.getByRole('button', { name: 'Pause Skeleton preview' }).click();
  await expect(shape).toHaveCSS('animation-name', 'none');
  expect(await shape.evaluate(element => getComputedStyle(element, '::after').animationName)).toBe('none');
  await expect(shape).toBeVisible();

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(shape).toHaveCSS('animation-name', 'none');
  await expect(shape).toBeVisible();
});

for (const width of [1280, 320]) {
  test(`gallery contents links reach local headings at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 780 });
    await page.goto('/?lang=en#/overview');
    const sample = page.locator('[data-preview="table-of-contents"]');
    const contents = sample.getByRole('navigation', { name: 'On this page' });
    const article = sample.getByRole('article', { name: 'Usage guide' });
    const heading = article.getByRole('heading', { name: 'Usage guide' });
    const toggle = contents.getByRole('button', { name: 'Browse sections' });
    if (width === 320) await toggle.click();
    const link = contents.getByRole('link', { name: 'Usage guide' });
    const href = await link.getAttribute('href');
    expect(href).toBeTruthy();
    await expect(heading).toHaveAttribute('id', decodeURIComponent(href!.slice(1)));
    await link.press('Enter');
    await expect(heading).toBeFocused();
    await expect.poll(() => article.evaluate(element => element.scrollTop)).toBeGreaterThan(0);
    if (width === 320) {
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await toggle.click();
    }
    await expect(link).toHaveAttribute('aria-current', 'location');
    await expect(page).toHaveURL(/#\/overview$/);
  });
}

test('gallery link and tabs reveal real local content on the first activation', async ({ page }) => {
  await page.goto('/?lang=en#/overview');
  const links = page.locator('[data-preview="link-controls"]');
  const link = links.getByRole('link', { name: 'Read guide' });
  const href = await link.getAttribute('href');
  expect(href).toBeTruthy();
  const target = links.locator(`[id="${decodeURIComponent(href!.slice(1))}"]`);
  await expect(target).toBeHidden();
  await link.press('Enter');
  await expect(target).toBeVisible();
  await expect(target).toContainText('Usage guide');
  await expect(page).toHaveURL(/#\/overview$/);

  const tabs = page.locator('[data-preview="tabs"]');
  const settings = tabs.getByRole('tab', { name: 'Settings' });
  await settings.click();
  await expect(settings).toHaveAttribute('aria-selected', 'true');
  await expect(tabs.getByRole('tabpanel', { name: 'Settings' })).toHaveText('Project settings');
  await expect(page).toHaveURL(/#\/overview$/);
});

test.describe('preview playback with touch input', () => {
  test.use({ hasTouch: true, viewport: { width: 320, height: 780 } });

  test('the tooltip pause affordance matches availability of the decorative cue', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/?lang=en#/overview');
    const sample = page.locator('[data-preview="tooltip"]');
    const trigger = sample.getByRole('link', { name: 'Reference' });
    await trigger.scrollIntoViewIfNeeded();
    await expect(trigger).toBeVisible();
    const fineHover = await page.evaluate(() => matchMedia('(hover: hover) and (pointer: fine)').matches);
    const pause = sample.locator('.gallery-motion-toggle');
    if (fineHover) await expect(pause).toBeVisible();
    else {
      await expect(pause).toBeHidden();
      await expect(sample.locator('.gallery-tooltip-cue')).toBeHidden();
    }
  });
});
