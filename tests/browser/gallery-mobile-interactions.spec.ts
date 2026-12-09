import { expect, test, type Locator, type Page } from '@playwright/test';

const sample = (page: Page, id: string) => page.locator(`[data-gallery-mobile="${id}"]`);
const overview = async (page: Page) => {
  await page.goto('/?lang=en#/overview');
  await expect(page.getByRole('heading', { name: 'Components', exact: true, level: 1 })).toBeVisible();
};

const drag = async (page: Page, target: Locator, { x, y }: { x: number; y: number }) => {
  await target.evaluate((element) => element.scrollIntoView({ block: 'center' }));
  const bounds = await target.boundingBox();
  expect(bounds).not.toBeNull();
  const point = { x: bounds!.x + bounds!.width / 2, y: bounds!.y + bounds!.height / 2 };
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  await page.mouse.move(point.x + x, point.y + y, { steps: 8 });
  await page.mouse.up();
};

test('mobile gallery sheets preserve confirmed inputs and restore focus', async ({ page }) => {
  await page.setViewportSize({ width: 1180, height: 840 });
  await overview(page);
  const galleryUrl = page.url();
  const sheet = sample(page, 'bottom-sheet');
  const filters = sheet.getByRole('button', { name: 'Open filters' });

  await filters.click();
  const filterDialog = page.getByRole('dialog', { name: 'Filters', exact: true });
  await expect(filterDialog).toBeVisible();
  const resize = filterDialog.getByRole('button', { name: 'Resize sheet' });
  const originalHeight = (await filterDialog.boundingBox())!.height;
  await resize.press('End');
  await expect.poll(async () => (await filterDialog.boundingBox())!.height).toBeGreaterThan(originalHeight);
  const filter = filterDialog.getByRole('textbox', { name: 'Search' });
  await filter.fill('keyboard');
  await filter.press('Enter');
  await expect(filterDialog).toBeHidden();
  await expect(filters).toBeFocused();
  await expect(sheet.getByRole('status')).toHaveText('Filters: keyboard');

  await filters.press('Enter');
  await expect(filter).toHaveValue('keyboard');
  await filter.fill('discarded');
  await filter.press('Escape');
  await expect(filterDialog).toBeHidden();
  await expect(filters).toBeFocused();
  await expect(sheet.getByRole('status')).toHaveText('Filters: keyboard');

  const profile = sample(page, 'adaptive-dialog');
  const edit = profile.getByRole('button', { name: 'Edit profile' });
  await edit.press('Space');
  const editor = page.getByRole('dialog', { name: 'Edit profile' });
  await expect(editor).toHaveClass(/om-centered/);
  await editor.getByRole('textbox', { name: 'Name' }).fill('Morgan');
  await editor.getByRole('button', { name: 'Done' }).click();
  await expect(editor).toBeHidden();
  await expect(edit).toBeFocused();
  await expect(profile.getByRole('status')).toHaveText('Morgan');
  await edit.click();
  await expect(editor.getByRole('textbox', { name: 'Name' })).toHaveValue('Morgan');
  await editor.press('Escape');
  await expect(edit).toBeFocused();
  await expect(page).toHaveURL(galleryUrl);
});

test('swiping and pulling a real gallery surface work on the first drag', async ({ page }) => {
  await page.setViewportSize({ width: 1180, height: 840 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await overview(page);
  const galleryUrl = page.url();
  const swipe = sample(page, 'swipe-action');
  const trigger = swipe.getByRole('button', { name: 'Show actions' });
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  await expect(swipe.getByRole('button', { name: 'Archive' })).toHaveCount(0);
  await drag(page, swipe.locator('.om-swipe-content'), { x: -85, y: 0 });
  const hide = swipe.getByRole('button', { name: 'Hide actions' });
  await expect(hide).toHaveAttribute('aria-expanded', 'true');
  await swipe.getByRole('button', { name: 'Archive' }).press('Enter');
  await expect(trigger).toBeFocused();
  await expect(swipe.getByRole('status')).toHaveText('Message archived');
  await trigger.press('Enter');
  await swipe.getByRole('button', { name: 'Restore' }).press('Escape');
  await expect(trigger).toBeFocused();
  await expect(trigger).toHaveAttribute('aria-expanded', 'false');

  const refresh = sample(page, 'pull-to-refresh');
  await expect(refresh.getByText('Revision 0')).toBeVisible();
  await drag(page, refresh.locator('.om-refresh-handle'), { x: 0, y: 90 });
  await expect(refresh.getByText('Revision 1')).toBeVisible();
  await expect(refresh.getByRole('status')).toHaveText('Refreshed');
  await refresh.getByRole('button', { name: 'Refresh' }).press('Enter');
  await expect(refresh.getByText('Revision 2')).toBeVisible();
  await expect(page).toHaveURL(galleryUrl);
});

test.describe('compact gallery on touch', () => {
  test.use({ viewport: { width: 320, height: 800 }, hasTouch: true, colorScheme: 'dark', reducedMotion: 'reduce' });

  test('taps choose real actions and destinations without navigating the host', async ({ page }) => {
    await overview(page);
    const galleryUrl = page.url();
    const editorTrigger = sample(page, 'adaptive-dialog').getByRole('button', { name: 'Edit profile' });
    await editorTrigger.tap();
    const editor = page.getByRole('dialog', { name: 'Edit profile' });
    await expect(editor).toHaveClass(/om-sheet/);
    await editor.getByRole('button', { name: 'Done' }).tap();
    await expect(editor).toBeHidden();
    await expect(editorTrigger).toBeFocused();

    const actions = sample(page, 'action-sheet');
    const choose = actions.getByRole('button', { name: 'Choose action' });
    await choose.tap();
    const list = page.getByRole('dialog', { name: 'Choose action' });
    await expect(list.getByRole('button', { name: 'Cancel' })).toBeFocused();
    await list.getByRole('button', { name: 'Duplicate' }).tap();
    await expect(list).toBeHidden();
    await expect(choose).toBeFocused();
    await expect(actions.getByRole('status')).toHaveText('Duplicate');

    const navigation = sample(page, 'bottom-navigation');
    const inbox = navigation.getByRole('link', { name: 'Inbox' });
    const projects = navigation.getByRole('link', { name: 'Projects' });
    const hrefs = await navigation.getByRole('link').evaluateAll((links) => links.map((link) => ({
      href: link.getAttribute('href'),
      hasDestination: !!document.getElementById(link.getAttribute('href')?.slice(1) ?? ''),
    })));
    expect(new Set(hrefs.map(({ href }) => href)).size).toBe(3);
    expect(hrefs.every(({ hasDestination }) => hasDestination)).toBe(true);
    await expect(inbox).toHaveAttribute('aria-current', 'page');
    await projects.tap();
    await expect(projects).toHaveAttribute('aria-current', 'page');
    await expect(inbox).not.toHaveAttribute('aria-current');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await expect(page).toHaveURL(galleryUrl);
  });
});
