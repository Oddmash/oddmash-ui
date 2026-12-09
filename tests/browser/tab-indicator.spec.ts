import { expect, test, type Locator } from '@playwright/test';

const offset = (list: Locator) => list.evaluate(element => {
  return new DOMMatrixReadOnly(getComputedStyle(element, '::after').transform).e;
});

test('sliding tab indicator reverses without delaying selection or moving focus', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#/tabs');
  const preview = page.locator('.playground .preview');
  const list = preview.getByRole('tablist', { name: 'Project views' });
  const first = list.getByRole('tab', { name: 'Activity' });
  const second = list.getByRole('tab', { name: 'Settings' });
  await expect(list).toHaveAttribute('data-om-tabs-indicator-ready', '');
  const start = await offset(list);
  await list.evaluate(element => {
    const observe = (event: Event) => {
      if (!(event instanceof TransitionEvent) || event.target !== element || event.propertyName !== 'transform') return;
      const marker = element.getAnimations({ subtree: true }).find(animation =>
        'transitionProperty' in animation && animation.transitionProperty === 'transform',
      );
      if (!marker?.effect) return;
      element.removeEventListener('transitionstart', observe);
      marker.pause();
      marker.currentTime = Number(marker.effect.getComputedTiming().duration) / 2;
      element.dataset.testIndicatorDuration = String(marker.effect.getComputedTiming().duration);
      element.dataset.testIndicatorMiddle = String(new DOMMatrixReadOnly(getComputedStyle(element, '::after').transform).e);
    };
    element.addEventListener('transitionstart', observe);
  });
  await first.press('ArrowRight');
  await expect(second).toBeFocused();
  await expect(second).toHaveAttribute('aria-selected', 'true');
  await expect(list).toHaveAttribute('data-test-indicator-duration', '240');
  const middle = Number(await list.getAttribute('data-test-indicator-middle'));
  expect(middle).toBeGreaterThan(start + 1);
  const end = await second.evaluate(tab => {
    const list = tab.closest('[role="tablist"]')!;
    return tab.getBoundingClientRect().left - list.getBoundingClientRect().left;
  });
  expect(middle).toBeLessThan(end);
  await second.press('ArrowLeft');
  await expect(first).toBeFocused();
  await expect(first).toHaveAttribute('aria-selected', 'true');
  await expect.poll(() => offset(list)).toBeCloseTo(start, 0);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await first.press('ArrowRight');
  await expect(second).toHaveAttribute('aria-selected', 'true');
  await expect.poll(() => offset(list)).toBeCloseTo(end, 0);
  await page.emulateMedia({ forcedColors: 'active' });
  await expect.poll(() => list.evaluate(element => getComputedStyle(element, '::after').content)).toBe('none');
});

test('checkbox press and radio selection preserve native behavior and geometry', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  for (const [role, name] of [['checkbox', 'Capture keyboard events'], ['radio', 'Oldest first']] as const) {
    await page.goto(`/#/${role}`);
    const control = page.locator('.playground .preview').getByRole(role, { name });
    await control.hover();
    const initial = await control.isChecked();
    const bounds = (await control.boundingBox())!;
    await page.mouse.move(bounds.x + bounds.width / 2, bounds.y + bounds.height / 2);
    await page.mouse.down();
    if (role === 'checkbox') await expect(control).toHaveCSS('box-shadow', /0px 1px 0px 0px inset$/);
    expect(await control.boundingBox()).toEqual(bounds);
    await page.mouse.up();
    expect(await control.isChecked()).toBe(!initial);
    if (role === 'checkbox') await expect(control).toHaveCSS('box-shadow', 'none');
  }
});

test('sliding indicator follows repositioned tabs inside a scaled ancestor', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#/tabs');
  const list = page.locator('.playground .preview').getByRole('tablist', { name: 'Project views' });
  const active = list.getByRole('tab', { name: 'Settings' });
  await active.press('Enter');
  await expect(active).toHaveAttribute('aria-selected', 'true');
  await expect(list).toHaveAttribute('data-om-tabs-indicator-ready', '');
  await list.evaluate((element: HTMLElement) => {
    element.parentElement!.style.transform = 'scale(0.8)';
    element.parentElement!.style.transformOrigin = 'left top';
    element.style.width = '500px';
    element.style.justifyContent = 'flex-start';
  });

  const alignment = () => active.evaluate(tab => {
    const list = tab.closest('[role="tablist"]') as HTMLElement;
    const bounds = list.getBoundingClientRect();
    const selected = tab.getBoundingClientRect();
    const style = getComputedStyle(list, '::after');
    const marker = new DOMMatrixReadOnly(style.transform);
    const scale = bounds.width / list.offsetWidth;
    const leftError = Math.abs((selected.left - bounds.left) - marker.e * scale);
    const sizeError = Math.abs(selected.width - Number.parseFloat(style.width) * marker.a * scale);
    return Math.max(leftError, sizeError);
  });
  await expect.poll(alignment).toBeLessThan(1);
  const before = await offset(list);
  await list.evaluate((element: HTMLElement) => { element.style.justifyContent = 'flex-end'; });
  await expect.poll(() => offset(list)).toBeGreaterThan(before);
  await expect.poll(alignment).toBeLessThan(1);
  await expect(active).toHaveAttribute('aria-selected', 'true');
});

test('default Tabs track the clicked width and respond to layout changes at 320px', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#/tabs');
  const preview = page.locator('.playground .preview');
  const list = preview.getByRole('tablist', { name: 'Project views' });
  const second = list.getByRole('tab', { name: 'Settings' });
  await expect(list).toHaveAttribute('data-om-tabs-indicator-ready', '');
  await list.getByRole('tab', { name: 'Activity' }).evaluate(tab => { tab.style.inlineSize = '100px'; });
  await expect.poll(() => list.evaluate(element => {
    return new DOMMatrixReadOnly(getComputedStyle(element, '::after').transform).a;
  })).toBeCloseTo(100, 0);
  await second.click();
  await expect(second).toHaveAttribute('aria-selected', 'true');
  await expect(preview.getByRole('textbox', { name: 'Project name' })).toBeVisible();
  await expect(list.getByRole('tab', { selected: true })).toHaveCount(1);
  await expect(list).toHaveCSS('position', 'relative');
  await page.setViewportSize({ width: 320, height: 800 });
  const markerError = () => second.evaluate(tab => {
    const list = tab.closest('[role="tablist"]')!;
    const style = getComputedStyle(list, '::after');
    const marker = new DOMMatrixReadOnly(style.transform);
    const expected = tab.getBoundingClientRect();
    return Math.max(Math.abs(marker.e - expected.left + list.getBoundingClientRect().left),
      Math.abs(marker.a * Number.parseFloat(style.width) - expected.width));
  });
  await expect.poll(markerError).toBeLessThan(1);
});
