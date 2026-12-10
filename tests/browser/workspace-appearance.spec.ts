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
  for (const theme of ['light', 'dark']) {
    await page.setContent(`<div data-om-theme="${theme}"><div data-om-appearance="workspace">${markup}</div><div>${markup}</div></div>`);
    await page.addStyleTag({ content: tokens + css });
    const workspace = page.locator('[data-om-appearance="workspace"]');
    const defaultCard = page.getByText('Workspace', { exact: true }).last();
    const profileBorder = await workspace.getByText('Workspace', { exact: true }).evaluate((element) => getComputedStyle(element).borderTopColor);
    await expect(defaultCard).not.toHaveCSS('border-top-color', profileBorder);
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
