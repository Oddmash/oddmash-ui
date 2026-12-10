import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { compileStringAsync } from 'sass';

const markup = '<div class="om-card">Workspace</div><table class="om-table"><thead><tr><th scope="col">Company</th></tr></thead><tbody><tr><td>Company A</td></tr></tbody></table><button class="om-button om-button--primary om-button--md">New application</button>';

const contrast = (colorA: string, colorB: string) => {
  const luminance = (color: string) => {
    const components = color.match(/\d+(?:\.\d+)?/g)?.slice(0, 3).map(Number) ?? [];
    const [r, g, b] = components.map((value) => {
      const normalized = value / 255;
      return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const values = [luminance(colorA), luminance(colorB)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
};

test('workspace uses quieter boundaries without sacrificing header contrast or focus', async ({ page }) => {
  const source = await readFile('src/styles.scss', 'utf8');
  const { css } = await compileStringAsync(source, { loadPaths: ['src'] });
  const tokens = await readFile('src/generated/tokens.css', 'utf8');
  // The stock workspace and standard card borders may resolve to the same
  // color. Vary their semantic inputs to prove customization stays scoped.
  const customWorkspaceLine = 'rgb(128, 128, 128)';
  for (const theme of ['light', 'dark']) {
    await page.setContent(`<div data-om-theme="${theme}" style="--om-semantic-workspace-line: ${customWorkspaceLine}"><div data-om-appearance="workspace">${markup}</div><div data-testid="standard">${markup}</div></div>`);
    await page.addStyleTag({ content: tokens + css });
    const workspace = page.locator('[data-om-appearance="workspace"]');
    const defaultCard = page.getByTestId('standard').getByText('Workspace', { exact: true });
    await expect(workspace.getByText('Workspace', { exact: true })).toHaveCSS('border-top-color', customWorkspaceLine);
    await expect(defaultCard).not.toHaveCSS('border-top-color', customWorkspaceLine);
    const header = await workspace.getByRole('columnheader', { name: 'Company' }).evaluate((element) => {
      const style = getComputedStyle(element);
      return [style.color, style.backgroundColor];
    });
    expect(contrast(header[0], header[1])).toBeGreaterThanOrEqual(4.5);
    await page.keyboard.press('Tab');
    const button = workspace.getByRole('button', { name: 'New application' });
    await expect(button).toBeFocused();
    await expect(button).toHaveCSS('outline-style', 'solid');
  }
});

test('workspace fields keep errors visible and tabs keep a non-color selection cue', async ({ page }) => {
  const { css } = await compileStringAsync(await readFile('src/styles.scss', 'utf8'), { loadPaths: ['src'] });
  const tokens = await readFile('src/generated/tokens.css', 'utf8');
  for (const theme of ['light', 'dark']) {
    await page.setContent(`<main data-om-theme="${theme}" data-om-appearance="workspace">
      <label>Company <input class="om-input" aria-invalid="true"></label>
      <label>Memo <textarea class="om-textarea"></textarea></label>
      <div class="om-tabs-list" role="tablist">
        <button class="om-tabs-trigger" role="tab" data-state="active" aria-selected="true">Active</button>
        <button class="om-tabs-trigger" role="tab" data-state="inactive" aria-selected="false">Archive</button>
      </div>
    </main>`);
    await page.addStyleTag({ content: tokens + css });
    const input = page.getByRole('textbox', { name: 'Company' });
    const invalidBorder = await input.evaluate((element) => getComputedStyle(element).borderBlockStartColor);
    await expect(page.getByRole('textbox', { name: 'Memo' })).not.toHaveCSS('border-block-start-color', invalidBorder);
    await page.keyboard.press('Tab');
    await expect(input).toBeFocused();
    await expect(input).toHaveCSS('border-block-start-color', invalidBorder);
    await expect(input).toHaveCSS('outline-style', 'solid');
    const active = page.getByRole('tab', { selected: true });
    await expect(active).toHaveCSS('font-weight', '600');
    await expect(page.getByRole('tab', { selected: false })).toHaveCSS('font-weight', '600');
    const activeLine = await active.evaluate((element) => getComputedStyle(element).borderBottomColor);
    await expect(page.getByRole('tab', { selected: false })).not.toHaveCSS('border-bottom-color', activeLine);
  }
});

test('workspace field chrome is quieter and maintains boundary contrast', async ({ page }) => {
  const { css } = await compileStringAsync(await readFile('src/styles.scss', 'utf8'), { loadPaths: ['src'] });
  const tokens = await readFile('src/generated/tokens.css', 'utf8');
  const fields = `<label>Name <input class="om-input"></label>
    <label>Notes <textarea class="om-textarea"></textarea></label>
    <label>Day <select class="om-select"><option>01</option></select></label>
    <button class="om-select om-select-dropdown-trigger" role="combobox" aria-expanded="false" aria-label="Status">Draft</button>
    <label>Invalid <input class="om-input" aria-invalid="true"></label>`;
  for (const theme of ['light', 'dark']) {
    await page.setContent(`<main data-om-theme="${theme}" style="background: var(--om-semantic-color-bg)">
      <div data-testid="pointer-parking" aria-hidden="true" style="width: 24px; height: 24px"></div>
      <div data-om-appearance="workspace">${fields}</div>
      <div data-testid="standard-fields">${fields}</div>
      <span data-testid="standard-border-color" hidden style="color: var(--om-semantic-color-border)"></span>
      <span data-testid="workspace-border-color" hidden style="color: var(--om-semantic-workspace-field-border)"></span>
      <span data-testid="workspace-field-fill" hidden style="color: var(--om-semantic-color-surface)"></span>
      <span data-testid="theme-background" hidden style="color: var(--om-semantic-color-bg)"></span>
    </main>`);
    await page.addStyleTag({ content: tokens + css });
    const parking = page.getByTestId('pointer-parking');
    await parking.hover();
    const workspace = page.locator('[data-om-appearance="workspace"]');
    const standard = page.getByTestId('standard-fields').getByRole('textbox', { name: 'Name' });
    const name = workspace.getByRole('textbox', { name: 'Name' });
    const cssColor = (id: string) => page.getByTestId(id).evaluate((element) => getComputedStyle(element).color);
    const [baseBorder, restBorder, fieldFill, themeBackground] = await Promise.all([
      cssColor('standard-border-color'), cssColor('workspace-border-color'), cssColor('workspace-field-fill'), cssColor('theme-background'),
    ]);
    await expect(standard).toHaveCSS('border-top-color', baseBorder);
    await expect(name).not.toBeFocused();
    await expect(name).toHaveCSS('border-top-color', restBorder);
    // Stylesheet insertion can transition the input fill from light to dark.
    await expect(name).toHaveCSS('background-color', fieldFill);
    await expect(page.locator('main')).toHaveCSS('background-color', themeBackground);
    const profile = await name.evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        border: style.borderTopColor,
        fill: style.backgroundColor,
        surface: getComputedStyle(document.querySelector('main')!).backgroundColor,
        radius: style.borderTopLeftRadius,
      };
    });
    expect(contrast(profile.border, profile.fill)).toBeGreaterThanOrEqual(3);
    expect(contrast(profile.border, profile.surface)).toBeGreaterThanOrEqual(3);
    expect(contrast(profile.border, profile.fill)).toBeLessThan(contrast(baseBorder, profile.fill));

    const hoverBorder = baseBorder;
    expect(contrast(hoverBorder, profile.fill)).toBeGreaterThan(contrast(profile.border, profile.fill));
    for (const field of [name, workspace.getByRole('textbox', { name: 'Notes' }), workspace.getByRole('combobox', { name: 'Day' }), workspace.getByRole('combobox', { name: 'Status' })]) {
      await expect(field).toHaveCSS('border-top-color', profile.border);
      await expect(field).toHaveCSS('border-top-left-radius', profile.radius);
      const rest = await field.boundingBox();
      await field.hover();
      await expect(field).toHaveCSS('border-top-color', hoverBorder);
      expect(await field.boundingBox()).toEqual(rest);
      await parking.hover();
      await expect(field).toHaveCSS('border-top-color', profile.border);
    }
    const rest = await name.boundingBox();
    await page.keyboard.press('Tab');
    await expect(name).toBeFocused();
    await expect(name).toHaveCSS('outline-style', 'solid');
    expect(await name.boundingBox()).toEqual(rest);

    const invalid = workspace.getByRole('textbox', { name: 'Invalid' });
    const invalidBorder = await invalid.evaluate((element) => getComputedStyle(element).borderTopColor);
    expect(invalidBorder).not.toEqual(profile.border);
    await invalid.hover();
    await expect(invalid).toHaveCSS('border-top-color', invalidBorder);
  }
});

test('workspace hover stays steady instead of replaying the standard edge pulse', async ({ page }) => {
  const { css } = await compileStringAsync(await readFile('src/styles.scss', 'utf8'), { loadPaths: ['src'] });
  const tokens = await readFile('src/generated/tokens.css', 'utf8');
  await page.setContent(`<main data-om-appearance="workspace">
    <button class="om-button om-button--primary">Save</button>
    <button class="om-button om-button--ghost">Edit</button>
  </main>`);
  await page.addStyleTag({ content: tokens + css });
  for (const name of ['Save', 'Edit']) {
    const button = page.getByRole('button', { name });
    const resting = await button.evaluate((element) => getComputedStyle(element).backgroundColor);
    await button.hover();
    await expect(button).toHaveCSS('animation-name', 'none');
    await expect(button).not.toHaveCSS('background-color', resting);
  }
});
