import { expect, test } from '@playwright/test';

for (const reducedMotion of ['reduce', 'no-preference'] as const) {
  test(`dialog can close and reopen without trapping focus (${reducedMotion})`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 780 });
    await page.emulateMedia({ reducedMotion });
    await page.goto('/#/dialog');
    const trigger = page.getByRole('button', { name: 'Edit project' });
    const dialog = page.getByRole('dialog');
    await trigger.press('Enter');
    await expect(dialog).toBeVisible();
    await expect(page.locator('#dialog-name')).toBeFocused();
    if (reducedMotion === 'no-preference') {
      const paused = await dialog.evaluate(element => {
        const animation = element.getAnimations().find(item => 'animationName' in item && item.animationName === 'om-dialog-reveal');
        if (!animation) return false;
        animation.currentTime = 0;
        animation.pause();
        const observer = new MutationObserver(() => {
          if (element.getAttribute('data-state') !== 'closed') return;
          for (const exit of element.getAnimations()) exit.pause();
          observer.disconnect();
        });
        observer.observe(element, { attributes: true, attributeFilter: ['data-state'] });
        return true;
      });
      expect(paused).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
    await trigger.press('Enter');
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveCSS('animation-name', reducedMotion === 'reduce' ? 'none' : 'om-dialog-reveal');
    await page.locator('.om-dialog-overlay').click({ position: { x: 5, y: 5 } });
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });
}
