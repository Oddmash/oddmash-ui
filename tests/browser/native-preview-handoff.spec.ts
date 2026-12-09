import { expect, test } from '@playwright/test';

test('the real input survives playback, accepts typing and resumes without swapping nodes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto('/#/overview');
  const stage = page.locator('[data-preview="input"]');
  const input = stage.getByRole('textbox', { name: 'Project name' });
  await stage.scrollIntoViewIfNeeded();
  await expect(stage).toHaveAttribute('data-in-view', 'true');
  await expect(stage.locator('.gallery-live-toggle, .gallery-playback')).toHaveCount(0);
  await input.evaluate(element => element.setAttribute('data-probe', 'original'));
  await page.clock.runFor(1700);
  await expect(input).toHaveValue(/^Odd/);
  await input.click();
  await input.fill('My project');
  await page.mouse.move(1, 1);
  await page.clock.runFor(2800);
  await expect(input).toHaveValue('My project');
  await page.getByRole('button', { name: 'All', exact: true }).focus();
  await expect(stage).toHaveAttribute('data-mode', 'paused');
  await page.clock.runFor(1700);
  await expect(input).toHaveValue('My project');
  await stage.getByRole('button', { name: 'Resume Input preview' }).click();
  await page.clock.runFor(1700);
  await expect(input).not.toHaveValue('My project');
  await expect(input).toHaveAttribute('data-probe', 'original');
});

for (const [id, role, label] of [
  ['checkbox', 'checkbox', 'Capture keyboard events'],
  ['radio', 'radio', 'Oldest first'],
  ['field', 'checkbox', 'Pointer'],
] as const) {
  test(`${id} label activates the shown control while replay is enabled`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.clock.install({ time: 0 });
    await page.clock.pauseAt(1000);
    await page.goto('/#/overview');
    const stage = page.locator(`[data-preview="${id}"]`);
    const control = stage.getByRole(role, { name: label });
    await stage.scrollIntoViewIfNeeded();
    await expect(stage.locator('.gallery-live-toggle, .gallery-playback')).toHaveCount(0);
    await expect(control).not.toBeChecked();
    await stage.getByText(label, { exact: true }).click();
    await expect(control).toBeChecked();
    await expect(stage).toHaveAttribute('data-mode', 'interactive');
    await page.clock.runFor(2800);
    await expect(control).toBeChecked();
  });
}

test('a slider drag pauses immediately and retains the live thumb outside the card', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto('/#/overview');
  const stage = page.locator('[data-preview="slider"]');
  const slider = stage.getByRole('slider', { name: 'Width' });
  await slider.scrollIntoViewIfNeeded();
  await expect(stage.locator('.gallery-live-toggle, .gallery-playback')).toHaveCount(0);
  const bounds = (await slider.boundingBox())!;
  const x = bounds.x + bounds.width * .72;
  const y = bounds.y + bounds.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, Math.max(1, y - 250));
  await expect.poll(async () => Number(await slider.inputValue())).toBeGreaterThan(320);
  const step = await stage.getAttribute('data-live-step');
  await page.clock.runFor(2800);
  await expect(stage).toHaveAttribute('data-live-step', step!);
  await page.mouse.up();
  await page.getByRole('button', { name: 'All', exact: true }).focus();
  await expect(stage).toHaveAttribute('data-mode', 'paused');
  await stage.getByRole('button', { name: 'Resume Slider preview' }).click();
  await expect(stage).toHaveAttribute('data-mode', 'loop');
});


for (const colorScheme of ['light', 'dark'] as const) {
  test(`display-only cards remain stable without playback controls in ${colorScheme}`, async ({ page }) => {
    await page.clock.install();
    await page.goto('/#/overview');
    for (const id of ['card', 'badge', 'summary-list', 'avatar', 'separator', 'table']) {
      await page.emulateMedia({ colorScheme, reducedMotion: 'no-preference' });
      const stage = page.locator(`[data-preview="${id}"]`);
      const content = stage.locator('[data-gallery-stage]');
      const details = stage.locator('..').locator('.gallery-caption').getByRole('link');
      await stage.scrollIntoViewIfNeeded();
      await expect(content).toBeVisible();
      await expect(details).toHaveAttribute('href', `#/${id}`);
      await expect(stage).toHaveAttribute('data-mode', 'static');
      await expect(stage.locator('.gallery-motion-toggle')).toHaveCount(0);
      const markup = await content.innerHTML();
      await page.clock.runFor(2000);
      expect(await content.innerHTML()).toBe(markup);
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await expect(stage).toHaveAttribute('data-mode', 'static');
      await expect(stage.locator('.gallery-motion-toggle')).toHaveCount(0);
      await expect(details).toBeVisible();
      expect(await content.innerHTML()).toBe(markup);
    }
  });
}
