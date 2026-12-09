import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator } from '@playwright/test';
import { componentIds } from '../../demo/content';
import previewTokens from '../../demo/preview-tokens.json' with { type: 'json' };
import { chooseDocsTheme } from './docs-test-helpers';

const mobileIds = [
  'bottom-sheet',
  'adaptive-dialog',
  'swipe-action',
  'pull-to-refresh',
  'action-sheet',
  'bottom-navigation',
] as const;

test('gallery covers the catalog and preserves the results, position and card focus on return', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 760 });
  await page.goto('/#/overview');
  const main = page.getByRole('main');
  const cards = main.locator('.gallery-grid .gallery-link');
  await expect(main.getByRole('combobox', { name: 'Component categories' })).toBeHidden();
  const hrefs = await cards.evaluateAll((links) => links.map((link) => {
    const destination = new URL((link as HTMLAnchorElement).href);
    return destination.hash || destination.pathname;
  }).sort());
  expect(hrefs).toEqual([
    ...componentIds.map((id) => `#/${id}`),
    ...mobileIds.map((id) => `/mobile/guide/${id}/`),
  ].sort());
  await expect(main.getByRole('list', { name: 'Components' })).toBeVisible();
  const search = main.getByRole('searchbox', { name: 'Search components' });
  const filter = main.getByRole('button', { name: 'Inputs', exact: true });
  await filter.click();
  await search.fill('a');
  const select = main.getByRole('link', { name: 'Switch', exact: true });
  await select.scrollIntoViewIfNeeded();
  const position = await page.evaluate(() => window.scrollY);
  expect(position).toBeGreaterThan(0);
  await select.press('Enter');
  await expect(page).toHaveURL(/#\/switch$/);
  await expect(page.locator('#page-title')).toBeFocused();
  await expect(main.locator('.preview').getByRole('switch').first()).toBeVisible();
  await page.goBack();
  await expect(search).toHaveValue('a');
  await expect(filter).toHaveAttribute('aria-pressed', 'true');
  await expect(select).toBeFocused();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(position);
  await search.fill('not-a-component-at-all');
  await expect(main.getByRole('status')).toHaveText('No matching components.');
  await expect(cards).toHaveCount(0);
});

test('back and forward restore each gallery visit separately', async ({ page }) => {
  await page.goto('/');
  const search = page.getByRole('searchbox', { name: 'Search components' });
  const inputs = page.getByRole('button', { name: 'Inputs', exact: true });
  const data = page.getByRole('button', { name: 'Data display', exact: true });
  const captions = page.locator('.gallery-caption');
  const switchLink = captions.getByRole('link', { name: 'Switch', exact: true });
  const avatarLink = captions.getByRole('link', { name: 'Avatar', exact: true });

  await inputs.click();
  await search.fill('Switch');
  await switchLink.click();
  await expect(page).toHaveURL(/#\/switch$/);
  await page.getByRole('link', { name: 'Oddmash UI home' }).click();
  await data.click();
  await search.fill('Avatar');
  await avatarLink.click();
  await expect(page).toHaveURL(/#\/avatar$/);

  await page.goBack();
  await expect(search).toHaveValue('Avatar');
  await expect(data).toHaveAttribute('aria-pressed', 'true');
  await expect(avatarLink).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL(/#\/switch$/);
  await page.goBack();
  await expect(search).toHaveValue('Switch');
  await expect(inputs).toHaveAttribute('aria-pressed', 'true');
  await expect(switchLink).toBeFocused();

  await page.goForward();
  await expect(page).toHaveURL(/#\/switch$/);
  await page.goForward();
  await expect(search).toHaveValue('Avatar');
  await expect(data).toHaveAttribute('aria-pressed', 'true');
  await expect(avatarLink).toBeFocused();

  await search.fill('Table');
  await page.goBack();
  await expect(page).toHaveURL(/#\/switch$/);
  await page.reload();
  await page.goForward();
  await expect(search).toHaveValue('Table');
  await expect(data).toHaveAttribute('aria-pressed', 'true');
});

test('a gallery visit remembers scrolling before using browser history', async ({ page }) => {
  await page.goto('/');
  await page.locator('.gallery-caption').getByRole('link', { name: 'Button', exact: true }).click();
  await expect(page).toHaveURL(/#\/button$/);
  await page.getByRole('link', { name: 'Oddmash UI home' }).click();
  await expect(page).toHaveURL(/#\/overview$/);
  await expect(page.getByRole('searchbox', { name: 'Search components' })).toBeVisible();

  await page.evaluate(async () => { await document.fonts.ready; });
  const scrollY = () => page.evaluate(() => window.scrollY);
  await page.evaluate(() => new Promise<void>((resolve) => {
    window.addEventListener('scroll', () => resolve(), { once: true });
    window.scrollTo(0, 900);
  }));
  const position = await scrollY();
  expect(position).toBeGreaterThan(500);

  await page.goBack();
  await expect(page).toHaveURL(/#\/button$/);
  await page.reload();
  await page.goForward();
  await expect(page).toHaveURL(/#\/overview$/);
  // WebKit can round the restored offset by one CSS pixel at Desktop Safari DPR.
  await expect.poll(async () => Math.abs(await scrollY() - position)).toBeLessThanOrEqual(1);
});

test('compact localized gallery opens details, and section navigation reaches the moved examples', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('/?lang=ko#/overview');
  const search = page.getByRole('searchbox', { name: '컴포넌트 검색' });
  const category = page.getByRole('combobox', { name: '컴포넌트 분류' });
  await category.click();
  await page.getByRole('option', { name: '입력', exact: true }).click();
  await expect(category).toHaveText('입력');
  await search.fill('날짜 범위');
  await expect(page.locator('.gallery-grid .gallery-sample')).toHaveCount(1);
  await expect(page.locator('.gallery-grid .gallery-sample')).toHaveAttribute('data-preview', 'date-calendar');
  const card = page.getByRole('main').getByRole('link', { name: '기간', exact: true });
  await expect(card).toBeVisible();
  await card.click();
  await expect(page).toHaveURL(/#\/date-range-picker$/);
  await expect(page.locator('#page-title')).toHaveText('기간 선택기');
  await page.goBack();
  await expect(search).toHaveValue('날짜 범위');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.getByRole('navigation', { name: '문서 섹션' }).getByRole('link', { name: '패턴', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: '문서 검색' }).click();
  const searchDialog = page.getByRole('dialog', { name: '문서 검색' });
  await searchDialog.getByRole('combobox').fill('패턴');
  await searchDialog.getByRole('option', { name: '패턴', exact: true }).click();
  await expect(page).toHaveURL(/#\/patterns$/);
  await page.getByRole('main').locator('a[href="#/interaction-pattern"]').click();
  const lab = page.locator('.pattern-content .interaction-lab');
  await expect(lab).toBeVisible();
  await lab.locator('input').first().fill('Demo project');
  await lab.locator('button[type=submit]').click();
  await expect(lab.getByRole('status')).toContainText('Demo project');
});

const overflowingSamples = (samples: Locator) =>
  samples.evaluateAll((elements) =>
    elements.flatMap((sample) => {
      const box = sample.getBoundingClientRect();
      const content = sample.querySelector('[data-gallery-stage]')?.getBoundingClientRect();
      const tolerance = 1;
      const centered = content &&
        Math.abs(content.left + content.width / 2 - (box.left + box.width / 2)) <= tolerance &&
        Math.abs(content.top + content.height / 2 - (box.top + box.height / 2)) <= tolerance;
      if (
        sample.scrollWidth <= sample.clientWidth + tolerance &&
        sample.scrollHeight <= sample.clientHeight + tolerance &&
        content &&
        content.width > 0 &&
        content.height > 0 &&
        centered &&
        content.left >= box.left - tolerance &&
        content.top >= box.top - tolerance &&
        content.right <= box.right + tolerance &&
        content.bottom <= box.bottom + tolerance
      ) {
        return [];
      }
      return [sample.getAttribute('data-preview')];
    }),
  );

test('every catalog preview fits its card on desktop and mobile in both themes', async ({ page }, testInfo) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/overview');
  await page.addStyleTag({ content: '.gallery-sample { content-visibility: visible !important; }' });
  await page.evaluate(() => document.fonts.ready);
  const samples = page.locator('.gallery-grid .gallery-sample');
  await expect(samples).toHaveCount(componentIds.length + mobileIds.length - 3);
  await expect(page.locator('.gallery-caption p')).toHaveCount(0);

  for (const width of [1440, 1024, 768, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    for (const theme of ['Light', 'Dark'] as const) {
      await chooseDocsTheme(page, theme);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      const size = (id: string) => page.locator(`.gallery-grid > li:has([data-preview="${id}"])`).boundingBox();
      const [base, wide, calendar] = await Promise.all([size('button'), size('table'), size('date-calendar')]);
      expect(Math.abs(base!.width - base!.height)).toBeLessThan(2);
      expect(Math.abs(calendar!.width - wide!.width)).toBeLessThan(2);
      expect(calendar!.height).toBeGreaterThanOrEqual(base!.height - 2);
      expect(calendar!.height).toBeLessThan(base!.height * 2);
      if (width >= 768) {
        expect(wide!.width).toBeGreaterThan(base!.width * 2);
      } else {
        expect(Math.abs(wide!.width - base!.width)).toBeLessThan(2);
      }
      await expect.poll(() => overflowingSamples(samples), {
        message: `Previews must fit and center in their card at ${width}px in ${theme} theme`,
      }).toEqual([]);
      if (width === 1440 || width === 320) {
        await page.screenshot({
          path: testInfo.outputPath(`gallery-${width}-${theme.toLowerCase()}.png`),
          animations: 'disabled',
        });
      }
    }
  }
});

test('gallery fits all supported languages at 320px and passes accessibility checks', async ({ page, browserName }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 780 });
  for (const locale of ['en', 'ko', 'ja', 'zh-CN']) {
    await page.goto(`/?lang=${locale}#/overview`);
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    await page.addStyleTag({ content: '.gallery-sample { content-visibility: visible !important; }' });
    await page.evaluate(() => document.fonts.ready);
    const samples = page.locator('.gallery-grid .gallery-sample');
    await expect(samples).toHaveCount(componentIds.length + mobileIds.length - 3);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await expect.poll(() => overflowingSamples(samples), {
      message: `Previews must fit their card in ${locale} at 320px`,
    }).toEqual([]);
    const accessibility = await new AxeBuilder({ page }).setLegacyMode(browserName === 'firefox').analyze();
    expect(accessibility.violations, `Accessibility violations in ${locale}`).toEqual([]);
  }
});

const hasRunningLoop = (preview: Locator) => preview.locator('.gallery-replay-frame').count().then(count => count > 0);

test('hover leaves playback running and each card can freeze and resume its own frame', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 1100 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.install();
  await page.goto('/#/overview');
  const preview = page.locator('.gallery-sample[data-preview="button"]');
  const other = page.locator('.gallery-sample[data-preview="input"]');
  await preview.scrollIntoViewIfNeeded();
  const frame = preview.locator('.gallery-replay-frame');
  const otherFrame = other.locator('.gallery-replay-frame');
  await expect(frame).toBeVisible();
  await expect(otherFrame).toBeVisible();
  await expect(page.locator('.gallery-tools .gallery-motion-toggle')).toHaveCount(0);

  await preview.hover();
  const hoverStep = await frame.getAttribute('data-step');
  await page.clock.runFor(1600);
  await expect(frame).not.toHaveAttribute('data-step', hoverStep!);
  await expect(preview).toHaveAttribute('data-mode', 'loop');

  const pause = preview.getByRole('button', { name: 'Pause Button preview', exact: true });
  const [cardBox, buttonBox] = await Promise.all([preview.boundingBox(), pause.boundingBox()]);
  expect(buttonBox!.x + buttonBox!.width / 2).toBeGreaterThan(cardBox!.x + cardBox!.width / 2);
  expect(buttonBox!.y + buttonBox!.height / 2).toBeLessThan(cardBox!.y + cardBox!.height / 2);
  await pause.click();
  await expect(preview).toHaveAttribute('data-mode', 'paused');
  await expect(frame).toHaveAttribute('data-om-motion', 'none');
  const pausedStep = await frame.getAttribute('data-step');
  const otherStep = await otherFrame.getAttribute('data-step');
  await page.clock.runFor(1600);
  await expect(frame).toHaveAttribute('data-step', pausedStep!);
  await expect(otherFrame).not.toHaveAttribute('data-step', otherStep!);

  const resume = preview.getByRole('button', { name: 'Resume Button preview', exact: true });
  await resume.press('Enter');
  await expect(pause).toBeFocused();
  await expect(frame).toHaveAttribute('data-step', pausedStep!);
  await page.clock.runFor(1600);
  await expect(frame).not.toHaveAttribute('data-step', pausedStep!);

  const create = preview.getByRole('button', { name: 'Create project' });
  const status = preview.getByRole('status');
  await expect(status).toBeEmpty();
  const tryButton = preview.getByRole('button', { name: 'Try it — Button' });
  await tryButton.focus();
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(frame).toHaveCount(0);
  await expect(tryButton).toBeFocused();
  await page.evaluate(() => {
    Reflect.deleteProperty(document, 'hidden');
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(tryButton).toBeFocused();
  await tryButton.press('Enter');
  await expect(preview).toHaveAttribute('data-mode', 'interactive');
  await expect(create).toHaveAttribute('aria-busy', 'false');
  await expect(status).toBeEmpty();
  await create.click();
  await expect(preview).toHaveAttribute('data-mode', 'interactive');
  await expect(preview.locator('.gallery-playback')).toBeEmpty();
  await expect(create).toHaveAttribute('aria-busy', 'true');
  await page.clock.runFor(1600);
  await expect(status).toHaveText('Project created');
  await expect(page).toHaveURL(/#\/overview$/);

  await page.getByRole('searchbox', { name: 'Search components' }).focus();
  await expect(preview).toHaveAttribute('data-mode', 'loop');
  await expect(frame).toBeVisible();
});

test('notification stacks and overlay states are visible without activating their controls', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#/overview');
  const search = page.getByRole('searchbox', { name: 'Search components' });
  await search.fill('Toast');
  const toast = page.locator('[data-preview="toast"] .gallery-playback');
  await toast.scrollIntoViewIfNeeded();
  await expect(toast).toHaveAttribute('inert', '');
  await expect(toast.getByText('Project saved')).toBeVisible();
  await expect(toast.locator('.om-toast-region[data-state="open"]')).toHaveCount(2);
  const provider = page.locator('[data-preview="toast-provider"]');
  await provider.scrollIntoViewIfNeeded();
  const stack = provider.locator('.gallery-playback .om-toast-region[data-state="open"]');
  await expect(stack).toHaveCount(3);
  await page.evaluate(() => window.scrollTo(0, 0));
  await search.fill('Dialog');
  const dialog = page.locator('[data-preview="dialog"]');
  await dialog.scrollIntoViewIfNeeded();
  const panel = dialog.locator('.gallery-replay-overlay');
  await expect(panel).toHaveAttribute('data-open', 'true');
  await expect(panel).toHaveAttribute('data-open', 'false');
  await expect(panel).toHaveAttribute('data-open', 'true');
  await expect(panel).toHaveAttribute('data-open', 'false');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const still = dialog.locator('.gallery-replay-frame');
  await expect(still).toHaveAttribute('data-om-motion', 'none');
  await expect(panel).toHaveAttribute('data-open', 'true');
  await expect(panel.locator('.gallery-replay-dialog')).toHaveCSS('transition-duration', '0s');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await dialog.getByRole('button', { name: 'Edit project' }).press('Enter');
  await expect(page.getByRole('dialog', { name: 'Project settings' })).toBeVisible();
  await expect(panel).toHaveCount(0);
});

test('controlled replay shows distinct prop values and stops when the card leaves view', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#/overview');
  const slider = page.locator('[data-preview="slider"]');
  await expect(slider.locator('.gallery-playback')).toBeEmpty();
  await slider.scrollIntoViewIfNeeded();
  const range = slider.locator('.gallery-playback input[type="range"]');
  await expect(range).toHaveValue('220');
  await expect(range).toHaveValue('380');
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(slider.locator('.gallery-playback')).toBeEmpty();
});

test('a gallery link updates its existing status region without leaving the page', async ({ page }) => {
  await page.goto('/#/overview');
  await page.getByRole('searchbox', { name: 'Search components' }).fill('link controls');
  const preview = page.locator('.gallery-sample[data-preview="link-controls"]');
  const link = preview.getByRole('link', { name: 'Read guide' });
  const status = preview.getByRole('status');
  await expect(status).toBeEmpty();
  await link.press('Enter');
  await expect(status).toContainText('Usage guide');
  await expect(link).toBeFocused();
  await expect(page).toHaveURL(/#\/overview$/);
});

test('reduced motion leaves previews still until keyboard interaction and preserves detail navigation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/overview');
  const search = page.getByRole('searchbox', { name: 'Search components' });
  await search.fill('switch');
  const preview = page.locator('.gallery-sample[data-preview="switch"]');
  await preview.scrollIntoViewIfNeeded();
  await expect(preview).toHaveAttribute('data-mode', 'paused');
  await expect.poll(() => hasRunningLoop(preview)).toBe(false);

  const toggle = preview.getByRole('switch', { name: 'Capture interactions' });
  await expect(toggle).toBeVisible();
  await toggle.focus();
  await expect(preview).toHaveAttribute('data-mode', 'interactive');
  const checked = await toggle.isChecked();
  await page.keyboard.press('Space');
  await expect(toggle).toBeChecked({ checked: !checked });
  await expect(page).toHaveURL(/#\/overview$/);
  await search.focus();
  await expect(preview).toHaveAttribute('data-mode', 'paused');
  await expect(toggle).toBeChecked({ checked: !checked });

  await page.getByRole('link', { name: 'Switch', exact: true }).click();
  await expect(page).toHaveURL(/#\/switch$/);
  await page.goBack();
  await expect(search).toHaveValue('switch');
});

test('Empty State keeps keyboard focus as its action changes', async ({ page }) => {
  await page.goto('/#/overview');
  await page.getByRole('searchbox', { name: 'Search components' }).fill('empty state');
  const preview = page.locator('.gallery-sample[data-preview="empty-state"]');
  await preview.getByRole('button', { name: 'Capture interactions' }).press('Enter');
  const reset = preview.getByRole('button', { name: 'Reset demo' });
  await expect(reset).toBeFocused();
  await expect(preview.getByRole('status')).toHaveText('Recorded events');
  await reset.press('Enter');
  await expect(preview.getByRole('button', { name: 'Capture interactions' })).toBeFocused();
  await expect(preview.getByRole('status')).toHaveText('No events captured');
});

test('the Dialog example opens inside the card and returns focus to its trigger', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/overview');
  await page.getByRole('searchbox', { name: 'Search components' }).fill('dialog');
  const preview = page.locator('.gallery-sample[data-preview="dialog"]');
  const trigger = preview.getByRole('button', { name: 'Edit project' });
  await trigger.press('Enter');
  const dialog = preview.getByRole('dialog', { name: 'Project settings' });
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate((element) => {
    const popup = element.getBoundingClientRect();
    const card = element.closest('.gallery-sample')!.getBoundingClientRect();
    return popup.left >= card.left && popup.right <= card.right && popup.top >= card.top && popup.bottom <= card.bottom;
  })).toBe(true);
  await expect(page).toHaveURL(/#\/overview$/);

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('the Dialog reports a blank project name and accepts a valid replacement', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/overview');
  await page.getByRole('searchbox', { name: 'Search components' }).fill('dialog');
  const preview = page.locator('.gallery-sample[data-preview="dialog"]');
  const trigger = preview.getByRole('button', { name: 'Edit project' });
  await trigger.press('Enter');

  const dialog = preview.getByRole('dialog', { name: 'Project settings' });
  const name = dialog.getByRole('textbox', { name: 'Project name' });
  await name.fill('   ');
  await name.press('Enter');
  await expect(dialog).toBeVisible();
  const error = dialog.getByRole('alert');
  await expect(error).toBeVisible();
  await expect(error).toHaveText('Enter a project name.');
  await expect(name).toHaveAttribute('aria-invalid', 'true');
  await expect(name).toHaveAccessibleDescription('Enter a project name.');
  await expect(name).toBeFocused();

  await name.fill('  Preview project  ');
  await name.press('Enter');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await expect(preview.getByRole('status')).toHaveText('Preview project');
});

test('showing a focused toast again starts a full dismissal timer', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto('/#/overview');
  await page.getByRole('searchbox', { name: 'Search components' }).fill('toast');
  const preview = page.locator('.gallery-sample[data-preview="toast"]');
  const show = preview.getByRole('button', { name: 'Show toast' });
  const dismiss = preview.getByRole('button', { name: 'Dismiss notification' });
  const expiry = previewTokens.toastDuration;
  await show.press('Enter');
  await expect(dismiss).toBeVisible();
  await dismiss.focus();

  await page.clock.runFor(expiry + 1);
  await expect(dismiss).toBeVisible();
  await expect(dismiss).toBeFocused();

  await show.focus();
  await expect(dismiss).toBeVisible();
  await show.press('Enter');
  await page.clock.runFor(expiry - 1);
  await expect(dismiss).toBeVisible();
  await page.clock.runFor(2);
  await expect(dismiss).toBeHidden();
  await expect(show).toBeFocused();
});

test('a Mobile card keeps its navigation interactive and links to its canonical guide', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/overview');
  await page.getByRole('searchbox', { name: 'Search components' }).fill('bottom navigation');
  const preview = page.locator('.gallery-sample[data-preview="bottom-navigation"]');
  const inbox = preview.getByRole('link', { name: 'Inbox' });
  const projects = preview.getByRole('link', { name: 'Projects' });
  await expect(inbox).toHaveAttribute('aria-current', 'page');
  await projects.focus();
  await projects.click();
  await expect(projects).toHaveAttribute('aria-current', 'page');
  await expect(inbox).not.toHaveAttribute('aria-current', 'page');
  await expect(page).toHaveURL(/#\/overview$/);

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await preview.getByRole('button', { name: 'Pause Bottom Navigation preview', exact: true }).click();
  await expect(preview).toHaveAttribute('data-mode', 'paused');
  await page.getByRole('link', { name: 'Bottom Navigation', exact: true }).click();
  await expect(page).toHaveURL(/\/mobile\/guide\/bottom-navigation\/$/);
  await expect(page.getByRole('heading', { name: 'Bottom Navigation' }).first()).toBeVisible();

  await page.goBack();
  await expect(page.getByRole('searchbox', { name: 'Search components' })).toHaveValue('bottom navigation');
  const resume = preview.getByRole('button', { name: 'Resume Bottom Navigation preview', exact: true });
  await expect(resume).toBeVisible();
  await page.reload();
  await expect(resume).toBeVisible();
  await resume.click();
  await page.reload();
  await expect(preview.getByRole('button', { name: 'Pause Bottom Navigation preview', exact: true })).toBeVisible();
});

test.describe('touch gallery', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('the first tap reveals the live control without activating it or navigating', async ({ page }) => {
    await page.goto('/#/overview');
    await page.getByRole('searchbox', { name: 'Search components' }).fill('switch');
    const preview = page.locator('.gallery-sample[data-preview="switch"]');
    const toggle = preview.getByRole('switch', { name: 'Capture interactions' });
    const checked = await toggle.isChecked();

    await preview.scrollIntoViewIfNeeded();
    await preview.getByRole('button', { name: 'Try it — Switch' }).tap();
    await expect(toggle).toBeChecked({ checked });
    await toggle.tap();
    await expect(toggle).toBeChecked({ checked: !checked });
    await expect(page).toHaveURL(/#\/overview$/);
    await page.getByRole('link', { name: 'Switch', exact: true }).tap();
    await expect(page).toHaveURL(/#\/switch$/);
  });
});

test('loading cards require activation and show completion with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/overview');
  for (const id of ['progress', 'spinner', 'skeleton']) {
    const preview = page.locator(`.gallery-sample[data-preview="${id}"]`);
    const mark = preview.locator('.gallery-loading-mark');
    await expect(mark).toBeHidden();
    await preview.getByRole('button', { name: 'Show loading state' }).click();
    await expect(mark).toBeVisible();
    const status = preview.getByRole('status');
    await expect(status).toHaveCount(1);
    await expect(status).toHaveText('Done');
    await expect(status).toBeVisible();
    expect(await status.evaluate(element => getComputedStyle(element).clipPath)).toBe('none');
    if (id !== 'progress') await expect(mark).toBeHidden();
    await preview.getByRole('button', { name: 'Reset demo' }).click();
    await expect(mark).toBeHidden();
  }
});


test('gallery Input keeps its associated label visible after typing', async ({ page }) => {
  await page.goto('/?lang=en#/overview');
  const sample = page.locator('.gallery-sample[data-preview="input"]');
  const field = sample.getByRole('textbox', { name: 'Project name' });
  await field.fill('A new project');
  await expect(sample.getByText('Project name', { exact: true })).toBeVisible();
  await expect(field).toHaveAccessibleName('Project name');
  await expect(field).toHaveValue('A new project');
});
