import { expect, test } from '@playwright/test';
import { translations } from '../../demo/translations';
import { recipes, recipeSourceFiles } from '../../demo/motion-gallery/catalog';
import { readFile } from 'node:fs/promises';

test('registry identities, bounds and source paths match the built examples', async ({ request }) => {
  expect(new Set(recipes.map(recipe => recipe.id)).size).toBe(recipes.length);
  const index = await request.get('/llms.txt');
  expect(index.ok()).toBe(true);
  const links = await index.text();
  for (const recipe of recipes) {
    const { initial, min, max, step } = recipe.parameter;
    expect(initial).toBeGreaterThanOrEqual(min);
    expect(initial).toBeLessThanOrEqual(max);
    expect((initial - min) % step).toBe(0);
    expect(links).toContain(`recipes/${recipe.id}.md`);
    const document = await request.get(`/recipes/${recipe.id}.md`);
    expect(document.ok()).toBe(true);
    const markdown = await document.text();
    expect(markdown).toContain(recipe.accessibility);
    if (recipe.id === 'swipe-action') {
      expect(markdown).toContain('pnpm pack');
      expect(markdown).toContain('npm install /path/to/oddmash-ui-');
      expect(markdown).not.toContain('@oddmash/mobile-interactions');
      expect(markdown).not.toContain('packages/mobile pack');
    }
    expect(markdown).toContain(`#/motion-gallery/${recipe.id}`);
    expect(markdown).toContain(`import Recipe from './${recipe.id}';`);
    expect(markdown).toContain(`<Recipe value={${initial}} t={label => label} />`);
    const sources = await Promise.all(recipeSourceFiles(recipe.id).map(async ([file]) =>
      (await readFile(`demo/motion-gallery/${file}`, 'utf8')).trimEnd(),
    ));
    for (const source of sources) expect(markdown).toContain(source);
    for (const [index, locale] of ['ko', 'ja', 'zh-CN'].entries()) {
      const path = `recipes/${locale}/${recipe.id}.md`;
      expect(links).toContain(path);
      const localized = await request.get('/' + path);
      expect(localized.ok()).toBe(true);
      const body = await localized.text();
      expect(body).toContain(`# ${translations[recipe.title][index]}`);
      expect(body).toContain(translations[recipe.accessibility][index]);
      expect(body).toContain(`?lang=${locale}#/motion-gallery/${recipe.id}`);
      expect(body).toContain(translations['Run this recipe in your project'][index]);
      if (recipe.id === 'swipe-action') {
        expect(body).toContain('npm install /path/to/oddmash-ui-');
        expect(body).not.toContain('@oddmash/mobile-interactions');
      }
      for (const source of sources) expect(body).toContain(source);
    }
  }
});

test('gallery root and unknown recipe links explain how to open a preview', async ({ page }) => {
  for (const hash of ['#/motion-gallery', '#/motion-gallery/unknown']) {
    await page.goto('/?lang=ko' + hash);
    await expect(page.getByText('예제를 선택하면 미리보기와 소스 코드를 볼 수 있습니다.')).toBeVisible();
    await page.getByRole('link', { name: '스프링 스위치' }).click();
    await expect(page.locator('.gallery-stage').getByRole('switch')).toBeVisible();
    await expect(page.getByRole('link', { name: '프로젝트에서 이 예제 실행하기' }))
      .toHaveAttribute('href', './recipes/ko/spring-switch.md');
  }
});

test('recipe cards use squares and content-specific spans without changing reading order', async ({ page }) => {
  const bounds = (id: string) => page.locator(`.gallery-list > li:has([data-recipe-preview="${id}"])`).boundingBox();
  await page.setViewportSize({ width: 1280, height: 820 });
  await page.goto('/#/motion-gallery');
  const [square, wide, tall] = await Promise.all([bounds('spring-switch'), bounds('segmented-indicator'), bounds('drag-reorder')]);
  expect(Math.abs(square!.width - square!.height)).toBeLessThan(2);
  expect(wide!.width).toBeGreaterThan(square!.width * 2);
  expect(Math.abs(wide!.height - square!.height)).toBeLessThan(2);
  expect(Math.abs(tall!.width - square!.width)).toBeLessThan(2);
  expect(tall!.height).toBeGreaterThan(square!.height * 2);
  const sourceOrder = await page.locator('[data-recipe-preview]').evaluateAll(elements => elements.map(element => element.getAttribute('data-recipe-preview')));
  expect(sourceOrder).toEqual(recipes.map(recipe => recipe.id));
  await page.setViewportSize({ width: 320, height: 720 });
  const mobile = await Promise.all([bounds('spring-switch'), bounds('segmented-indicator'), bounds('drag-reorder')]);
  expect(mobile.map(box => Math.round(box!.width))).toEqual(Array(3).fill(Math.round(mobile[0]!.width)));
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('invalid parameters remain visible and have associated range and step guidance', async ({ page }) => {
  await page.goto('/#/motion-gallery/hold-to-confirm');
  const duration = page.getByRole('spinbutton', { name: 'Hold duration (ms)' });
  for (const invalid of ['9999', '850', '']) {
    await duration.fill(invalid);
    await duration.press('Tab');
    await expect(duration).toHaveValue(invalid);
    await expect(duration).toHaveAttribute('aria-invalid', 'true');
    await expect(duration).toHaveAccessibleDescription('Enter a value from 400 to 1600 ms in increments of 100.');
  }
  await duration.fill('900');
  await expect(duration).not.toHaveAttribute('aria-invalid');
  await duration.fill('9999');
  await page.getByRole('button', { name: 'Reset demo' }).click();
  await expect(duration).toHaveValue('800');
  await expect(duration).not.toHaveAttribute('aria-invalid');
});

test('a failed preview leaves source copying and recipe navigation available', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => {} } });
  });
  await page.route('**/assets/copy-confirmation-*.js', async route => {
    const response = await route.fetch();
    const source = await response.text();
    if (source.includes("import type { RecipeProps } from './recipe-props';")) {
      await route.fulfill({ response });
    } else {
      await route.abort('failed');
    }
  });
  await page.goto('/#/motion-gallery/copy-confirmation');
  await expect(page.getByRole('alert')).toHaveText('Preview unavailable. Reload or choose another recipe.');
  await page.getByRole('button', { name: 'Copy source copy-confirmation.tsx' }).click();
  await expect(page.getByText('Source copied', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Run this recipe in your project' }))
    .toHaveAttribute('href', './recipes/copy-confirmation.md');
  await page.getByRole('link', { name: 'Spring switch' }).click();
  await expect(page.getByRole('alert')).toHaveCount(0);
  const toggle = page.getByRole('switch');
  await toggle.press('Space');
  await expect(toggle).toBeChecked();
});

test('search and copy use the selected recipe and its exact source', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: {
      writeText: async (text: string) => { document.documentElement.dataset.clipboard = text; },
    } });
  });
  await page.goto('/#/motion-gallery');
  await page.getByRole('searchbox', { name: 'Find a recipe' }).fill('clipboard');
  await expect(page.getByRole('link', { name: 'Spring switch' })).toHaveCount(0);
  await page.getByRole('link', { name: 'Copy confirmation' }).click();
  await expect(page.getByRole('heading', { name: 'Copy confirmation' })).toBeFocused();
  const copy = page.getByRole('button', { name: 'Copy path' });
  await copy.click();
  await expect(page.getByRole('status').filter({ hasText: 'Path copied' })).toBeVisible();
  await page.getByRole('button', { name: 'Copy source copy-confirmation.tsx' }).click();
  const source = await readFile('demo/motion-gallery/copy-confirmation.tsx', 'utf8');
  await expect(page.locator('html')).toHaveAttribute('data-clipboard', source);
});

test('keyboard confirmation can be canceled and reset at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('/#/motion-gallery/hold-to-confirm');
  const hold = page.getByRole('button', { name: 'Hold to clear' });
  await hold.press('Enter');
  const confirm = page.getByRole('button', { name: 'Confirm clear' });
  await expect(confirm).toBeFocused();
  await confirm.press('Escape');
  await expect(hold).toBeFocused();
  await expect(confirm).toBeHidden();
  await page.getByRole('button', { name: 'Clear without holding' }).click();
  await confirm.press('Enter');
  await expect(page.getByText('Sample history cleared')).toBeVisible();
  await page.getByRole('button', { name: 'Reset demo' }).click();
  await expect(hold).toHaveAttribute('aria-disabled', 'false');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.body.clientWidth)).toBe(true);
});

test('confirm clear requires a fresh Enter press from either keyboard entry point', async ({ page }) => {
  await page.goto('/#/motion-gallery/hold-to-confirm');
  const confirm = page.getByRole('button', { name: 'Confirm clear' });
  const status = page.getByText('Sample history cleared', { exact: true });
  for (const name of ['Hold to clear', 'Clear without holding']) {
    await page.getByRole('button', { name, exact: true }).focus();
    await page.keyboard.down('Enter');
    await expect(confirm).toBeFocused();
    await page.keyboard.down('Enter');
    await expect(status).toBeHidden();
    await page.keyboard.up('Enter');
    await expect(status).toBeHidden();
    await confirm.press('Enter');
    await expect(status).toBeVisible();
    await page.getByRole('button', { name: 'Reset demo' }).click();
  }
});

test('localized deep links preserve native motion-free keyboard state', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.goto('/?lang=ko#/motion-gallery/spring-switch');
  await expect(page.getByRole('heading', { name: '스프링 스위치' })).toBeVisible();
  const toggle = page.locator('.om-recipe-spring');
  await toggle.press('Space');
  await expect(toggle).toBeChecked();
  await expect(toggle).toBeFocused();
  expect(await toggle.evaluate(element => getComputedStyle(element, '::before').transitionProperty)).toBe('none');
});

test('source copying is enabled only after the corresponding data loads', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: {
      writeText: async (text: string) => { document.documentElement.dataset.clipboard = text; },
    } });
  });
  let release: () => void = () => {};
  let requested: () => void = () => {};
  const held = new Promise<void>(resolve => { release = resolve; });
  const requestStarted = new Promise<void>(resolve => { requested = resolve; });
  await page.route('**/assets/recipes-*.js', async route => {
    requested();
    await held;
    await route.continue();
  });
  await page.goto('/#/motion-gallery/copy-confirmation', { waitUntil: 'commit' });
  try {
    await requestStarted;
    const delayedCopy = page.getByRole('button', { name: 'Copy source recipes.scss' });
    await expect(delayedCopy).toBeDisabled();
    await page.getByRole('button', { name: 'Copy source recipe-props.ts' }).click();
    await expect(page.getByText('Source copied', { exact: true })).toBeVisible();
    const source = await readFile('demo/motion-gallery/recipe-props.ts', 'utf8');
    await expect(page.locator('html')).toHaveAttribute('data-clipboard', source);
    const response = page.waitForResponse(response => /\/assets\/recipes-.*\.js$/.test(response.url()));
    release();
    await (await response).finished();
    await expect(delayedCopy).toBeEnabled();
    await expect(page.locator('html')).toHaveAttribute('data-clipboard', source);
  } finally {
    release();
  }
});


test('holding clears on release and can still be canceled after the threshold', async ({ page }) => {
  await page.clock.install();
  await page.goto('/#/motion-gallery/hold-to-confirm');
  const hold = page.getByRole('button', { name: 'Hold to clear' });
  const status = page.getByText('Sample history cleared', { exact: true });
  await hold.hover();
  await page.mouse.down();
  await page.clock.fastForward(1000);
  await expect(status).toBeHidden();
  await page.mouse.move(1, 1);
  await page.mouse.up();
  await expect(status).toBeHidden();
  await hold.hover();
  await page.mouse.down();
  await page.clock.fastForward(1000);
  await expect(status).toBeHidden();
  await page.mouse.up();
  await expect(status).toBeVisible();
});

test('repeated copy confirmation updates the same live region', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => {} } });
  });
  await page.goto('/#/motion-gallery/copy-confirmation');
  const copy = page.getByRole('button', { name: 'Copy path' });
  const status = page.locator('.gallery-preview [role=status]');
  await copy.click();
  await expect(status).toHaveText('Path copied');
  const firstResult = await status.locator('span').elementHandle();
  await copy.click();
  await expect(status).toHaveText('Path copied');
  expect(await firstResult!.evaluate(element => element.isConnected)).toBe(false);
});

test('gallery index renders interactive previews without opening a recipe', async ({ page }) => {
  await page.goto('/#/motion-gallery');
  const spring = page.locator('[data-recipe-preview="spring-switch"]');
  await spring.scrollIntoViewIfNeeded();
  const toggle = spring.getByRole('switch');
  await expect(toggle).toBeVisible();
  await toggle.press('Space');
  await expect(toggle).toBeChecked();
  await expect(page).toHaveURL(/#\/motion-gallery$/);
  await expect(page.locator('[data-recipe-preview]')).toHaveCount(recipes.length);
});

test('keyboard focus loads a preview before moving to the next recipe', async ({ page }) => {
  await page.addInitScript(() => {
    class OffscreenObserver {
      observe() {}
      disconnect() {}
      unobserve() {}
    }
    Object.defineProperty(window, 'IntersectionObserver', { value: OffscreenObserver });
  });
  await page.setViewportSize({ width: 390, height: 360 });
  await page.goto('/#/motion-gallery');
  const link = page.getByRole('link', { name: 'Spring switch' });
  await link.focus();
  const preview = page.locator('[data-recipe-preview="spring-switch"]');
  await page.keyboard.press('Tab');
  await expect(preview.getByRole('switch')).toBeFocused();
});
