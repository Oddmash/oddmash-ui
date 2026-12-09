import { expect, test } from '@playwright/test';

test('Dialog guide saves valid input and discards a cancelled edit', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('/?lang=en#/dialog');
  const trigger = page.getByRole('button', { name: 'Edit project' });
  const dialog = page.getByRole('dialog', { name: 'Project settings' });
  const input = dialog.getByRole('textbox', { name: 'Project name' });
  await trigger.press('Enter');
  await expect(input).toBeFocused();
  await input.fill('');
  expect(await input.evaluate((element: HTMLInputElement) => element.validity.valueMissing)).toBe(true);
  await input.fill('   ');
  await input.press('Enter');
  await expect(dialog).toBeVisible();
  await input.fill('Verified project');
  await input.press('Enter');
  await expect(trigger).toBeFocused();
  await trigger.press('Enter');
  await expect(input).toHaveValue('Verified project');
  await input.fill('Unsaved draft');
  await dialog.getByRole('button', { name: 'Cancel' }).press('Enter');
  await expect(trigger).toBeFocused();
  await trigger.press('Enter');
  await expect(input).toHaveValue('Verified project');
  await page.keyboard.press('Escape');
  await expect(trigger).toBeFocused();

  await page.getByRole('tab', { name: 'Code', exact: true }).click();
  const code = page.getByRole('tabpanel', { name: 'Code' });
  await expect(code).toContainText('setName(draft.trim())');
  await expect(code).toContainText('required');
  await expect(code).toContainText('Cancel');
});

for (const id of ['progress', 'spinner'] as const) {
  test(`${id} guide includes the repeated show and reset interaction in Code`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(`/?lang=en#/${id}`);
    const preview = page.getByRole('tabpanel', { name: 'Preview' });
    const indicator = preview.getByRole(id === 'progress' ? 'progressbar' : 'status');
    const show = preview.getByRole('button', { name: 'Show loading state' });
    const statusNode = id === 'spinner' ? await indicator.elementHandle() : null;
    if (statusNode) await expect(indicator).toBeEmpty();
    for (let index = 0; index < 2; index++) {
      await show.press('Space');
      await expect(indicator).toBeVisible();
      if (statusNode) await expect(indicator).toContainText('Connecting to inspector');
      const reset = preview.getByRole('button', { name: 'Reset demo' });
      await expect(reset).toBeFocused();
      await reset.press('Space');
      if (statusNode) {
        await expect(indicator).toBeEmpty();
        expect(await indicator.evaluate((element, node) => element === node, statusNode)).toBe(true);
      } else {
        await expect(indicator).toHaveCount(0);
      }
      await expect(show).toBeFocused();
    }

    await page.getByRole('tab', { name: 'Code', exact: true }).click();
    const code = page.getByRole('tabpanel', { name: 'Code' });
    await expect(code).toContainText("visible ? 'Reset demo' : 'Show loading state'");
    await expect(code).toContainText('aria-controls={id}');
    await expect(code).toContainText(id === 'progress' ? '<Progress' : '<Spinner');
  });
}
