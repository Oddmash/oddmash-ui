import { expect, test } from '@playwright/test';

test('Select reveals from the trigger edge in both placements and closes immediately', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 420 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/#/select');
  const preview = page.locator('.playground .preview');
  const trigger = preview.getByRole('combobox', { name: 'Environment' });
  const menu = preview.getByRole('listbox');
  await expect(trigger).toBeVisible();
  await page.addStyleTag({ content: '.playground .preview .om-select-dropdown { position: fixed; left: 20px; width: 240px; } .playground .preview { --om-semantic-motion-duration: 4s; }' });

  for (const placement of ['below', 'above'] as const) {
    await trigger.evaluate((element, side) => {
      const select = element.closest<HTMLElement>('.om-select-dropdown')!;
      select.style.top = side === 'above' ? '365px' : '80px';
    }, placement);
    await trigger.press('ArrowDown');
    await expect(menu).toHaveAttribute('data-placement', placement);
    const start = await menu.evaluate(element =>
      (element.getAnimations()[0]?.effect as KeyframeEffect | undefined)?.getKeyframes()[0]?.clipPath,
    );
    expect(start).toMatch(placement === 'above' ? /^inset\(100% 0(?:px)? 0(?:px)?(?: 0(?:px)?)?\)$/ : /^inset\(0(?:px)? 0(?:px)? 100%(?: 0(?:px)?)?\)$/);
    const originalMenu = (await menu.elementHandle())!;
    await trigger.press('Escape');
    expect(await originalMenu.isVisible()).toBe(false);
    await expect(trigger).toBeFocused();
  }

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await trigger.press('ArrowDown');
  await expect(menu).toBeVisible();
  await expect(menu).toHaveCSS('animation-name', 'none');
});
