import { expect, test, type Locator } from '@playwright/test';

const mark = (control: Locator) => control.evaluate(element =>
  getComputedStyle(element, '::before').clipPath);

test('primary controls share a visible focus gap and keep native form values at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 850 });
  await page.goto('/#/interaction-pattern');
  const lab = page.locator('.interaction-lab');
  const field = lab.getByRole('textbox', { name: 'Project name' });
  const checkbox = lab.getByRole('checkbox', { name: 'Capture keyboard events' });
  const toggle = lab.getByRole('switch', { name: 'Notifications' });
  const submit = lab.getByRole('button', { name: 'Save project' });
  const tabs = lab.getByRole('tablist');
  const firstTab = tabs.getByRole('tab', { name: 'Events' });

  for (const theme of ['light', 'dark']) {
    await page.locator('html').evaluate((root, value) => { root.dataset.omTheme = value; }, theme);
    for (const control of [field, checkbox, toggle, submit, firstTab]) {
      await control.press('Shift');
      await expect(control).toBeFocused();
      await expect(control).toHaveCSS('outline-style', 'solid');
      await expect(control).toHaveCSS('outline-width', '2px');
      await expect(control).toHaveCSS('outline-offset', '2px');
      expect(await control.evaluate(element => {
        const surface = element.closest('.interaction-lab')!;
        return getComputedStyle(element).outlineColor === getComputedStyle(surface).color;
      })).toBe(true);
    }
    await expect(submit).toHaveCSS('min-height', '40px');
    await expect(submit).toHaveCSS('border-radius', '8px');
    await expect(field).toHaveCSS('min-height', '40px');
    await expect(field).toHaveCSS('border-radius', '8px');
  }
  await expect(tabs).toHaveAttribute('data-om-tabs-indicator-ready', '');
  await expect(checkbox).toHaveJSProperty('indeterminate', true);
  await checkbox.press('Space');
  await expect(checkbox).toBeChecked();
  await toggle.click();
  await expect(toggle).toBeChecked();
  await toggle.press('Space');
  await expect(toggle).not.toBeChecked();
  await field.fill('Checked project');
  await field.press('Enter');
  await expect(lab.getByRole('status')).toHaveText('Saved Checked project');
  expect(await lab.locator('form').evaluate(form => Object.fromEntries(
    new FormData(form as HTMLFormElement),
  ))).toEqual({ project: 'Checked project', capture: 'on' });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
});

test('Button pulses at the edge twice without changing its fill or hit area', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#/interaction-pattern');
  const button = page.locator('.interaction-lab').getByRole('button', { name: 'Save project' });
  await button.scrollIntoViewIfNeeded();
  const fill = await button.evaluate(element => getComputedStyle(element).backgroundColor);
  const bounds = await button.boundingBox();
  await button.hover();
  await expect(button).toHaveCSS('animation-name', 'om-button-edge');
  await expect(button).toHaveCSS('animation-iteration-count', '2');
  await expect(button).toHaveCSS('background-color', fill);
  expect(await button.boundingBox()).toEqual(bounds);
  await expect.poll(() => button.evaluate(element => element.getAnimations().length)).toBe(0);
  await expect(button).toHaveCSS('box-shadow', 'none');

  await button.press('Shift');
  await expect(button).toBeFocused();
  await expect(button).toHaveCSS('animation-name', 'none');
  await page.mouse.move(0, 0);
  await button.evaluate(element => (element as HTMLButtonElement).blur());
  const initialBorder = await button.evaluate(element => getComputedStyle(element).borderTopColor);
  await button.locator('..').evaluate(element => { element.dataset.omMotion = 'none'; });
  await button.hover();
  await expect(button).toHaveCSS('animation-name', 'none');
  await expect(button).not.toHaveCSS('border-top-color', initialBorder);
  await button.locator('..').evaluate(element => { delete element.dataset.omMotion; });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await button.hover();
  await expect(button).toHaveCSS('animation-name', 'none');
  await button.evaluate(element => { (element as HTMLButtonElement).disabled = true; });
  await expect(button).toBeDisabled();
  await expect(button).toHaveCSS('animation-name', 'none');
});

for (const action of ['pointer', 'keyboard']) {
  test(`Checkbox bends the same stroke after native ${action} activation`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    await page.goto('/#/interaction-pattern');
    const checkbox = page.locator('.interaction-lab').getByRole('checkbox', { name: 'Capture keyboard events' });
    const mixed = await mark(checkbox);
    expect(mixed).toContain('94% 42%');
    await checkbox.evaluate((input: HTMLInputElement) => {
      input.addEventListener('change', () => {
        input.dataset.nativeCommit = String(input.checked && !input.indeterminate);
        const initial = getComputedStyle(input, '::before').clipPath;
        let frames = 20;
        const sample = () => {
          const shape = getComputedStyle(input, '::before').clipPath;
          if (shape !== initial && !shape.includes('94% 28%')) input.dataset.bending = 'yes';
          else if (--frames > 0) requestAnimationFrame(sample);
        };
        requestAnimationFrame(sample);
      }, { once: true });
    });
    if (action === 'pointer') await checkbox.click();
    else await checkbox.press('Space');
    await expect(checkbox).toHaveAttribute('data-native-commit', 'true');
    await expect(checkbox).toHaveAttribute('data-bending', 'yes');
    await expect.poll(() => mark(checkbox)).toContain('94% 28%');

    await checkbox.press('Space');
    await checkbox.press('Space');
    await expect(checkbox).toBeChecked();
    await expect(checkbox).toHaveJSProperty('indeterminate', false);
    await expect.poll(() => mark(checkbox)).toContain('94% 28%');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await checkbox.evaluate((input: HTMLInputElement) => { input.indeterminate = true; });
    expect(await mark(checkbox)).toBe(mixed);
    await checkbox.press('Space');
    await expect(checkbox).not.toBeChecked();
    await expect(checkbox).toHaveJSProperty('indeterminate', false);
    expect(await mark(checkbox)).toContain('94% 28%');
  });
}

test('touch does not impersonate button hover or double-toggle a Switch', async ({ browser, browserName, baseURL }) => {
  test.skip(browserName === 'firefox', 'Firefox cannot emulate the mobile pointer profile.');
  const context = await browser.newContext({ baseURL, hasTouch: true, isMobile: true, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/#/interaction-pattern');
    const lab = page.locator('.interaction-lab');
    const toggle = lab.getByRole('switch');
    const button = lab.getByRole('button', { name: 'Save project' });
    await toggle.tap();
    await expect(toggle).toBeChecked();
    await button.tap();
    await expect(lab.getByRole('status')).toHaveText('Saved Interaction Inspector');
    await expect(button).toHaveCSS('animation-name', 'none');
    await toggle.tap();
    await expect(toggle).not.toBeChecked();
  } finally {
    await context.close();
  }
});

test('the lab checkbox controls keyboard logging independently of native Switch state', async ({ page }) => {
  await page.goto('/#/interaction-pattern');
  const lab = page.locator('.interaction-lab');
  const checkbox = lab.getByRole('checkbox', { name: 'Capture keyboard events' });
  const toggle = lab.getByRole('switch', { name: 'Notifications' });
  const history = lab.getByRole('list', { name: 'Recent interactions' });
  await checkbox.press('Space');
  await expect(checkbox).toBeChecked();
  await toggle.press('Space');
  await expect(toggle).toBeChecked();
  await expect(history.getByRole('listitem').filter({ hasText: 'keydown' })).toContainText('Space');

  await checkbox.press('Space');
  await expect(checkbox).not.toBeChecked();
  await lab.getByRole('button', { name: 'Clear events' }).click();
  await toggle.press('Space');
  await expect(toggle).not.toBeChecked();
  await expect(history.getByRole('listitem').filter({ hasText: 'keydown' })).toHaveCount(0);
});
