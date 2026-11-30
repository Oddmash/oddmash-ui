import { mkdir, mkdtemp, rename, rm, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { basename, join } from 'node:path';
import { chromium } from '@playwright/test';
import { componentIds, pages } from '../demo/content';

const [baseUrl = 'http://127.0.0.1:4173/', output = 'test-results/motion-audit'] = process.argv.slice(2);
const revisionUrl = new URL('audit-revision.txt', baseUrl);
const revisionResponse = await fetch(revisionUrl);
const sampledRevision = (await revisionResponse.text()).trim();
if (!revisionResponse.ok || !/^[0-9a-f]{40}$/.test(sampledRevision)) {
  throw new Error(`Missing or invalid served build revision at ${revisionUrl}`);
}
const samples = {
  button: '.playground .preview .om-button',
  switch: '.om-switch',
  accordion: '.om-accordion',
  dialog: '.om-dialog-content',
  select: '.playground .preview [role=listbox]',
  progress: '.om-progress',
  skeleton: '.om-skeleton',
  spinner: '.om-spinner',
} as const;
await mkdir(output, { recursive: true });
const staging = await mkdtemp(join(output, '.capture-'));
const result = join(output, basename(staging).slice(1));
const browser = await chromium.launch({ channel: 'chromium' });
const report = {
  sampledRevision,
  auditRevision: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
  chromium: browser.version(),
  previews: pages.filter(({ id }) => componentIds.some(component => component === id)),
  runs: [] as unknown[],
};

try {
  for (const theme of ['light', 'dark'] as const) {
    for (const width of [320, 390, 768, 1440]) {
      for (const forcedColors of ['none', 'active'] as const) {
        const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme: theme, forcedColors });
        const metrics = [];
        for (const [id, selector] of Object.entries(samples)) {
          await page.goto(new URL(`#/${id}`, baseUrl).href);
          await page.locator('#page-title').waitFor();
          if (id === 'dialog') await page.getByRole('button', { name: 'Edit project' }).click();
          if (id === 'select') await page.locator('.playground .preview').getByRole('combobox', { name: 'Environment' }).click();
          if (id === 'progress' || id === 'skeleton' || id === 'spinner') {
            await page.getByRole('button', { name: 'Show loading state' }).first().click();
          }
          await page.locator(selector).first().waitFor();
          const state = await page.evaluate((targetSelector) => {
            const target = document.querySelector(targetSelector);
            const style = target && getComputedStyle(target);
            const rect = target?.getBoundingClientRect();
            return {
              overflow: document.documentElement.scrollWidth > innerWidth,
              component: style && rect && {
                width: rect.width, height: rect.height, color: style.color,
                background: style.backgroundColor, border: style.borderColor,
                transition: style.transition, animation: style.animation,
                radius: style.borderRadius,
              },
            };
          }, selector);
          metrics.push({ id, ...state });
          if (id === 'dialog' || id === 'switch') {
            await page.screenshot({ path: join(staging, `${theme}-${width}-${forcedColors}-${id}.png`), animations: 'disabled' });
          }
        }
        report.runs.push({ theme, width, forcedColors, metrics });
        await page.close();
      }
    }
  }
  const page = await browser.newPage();
  await page.goto(new URL('#/dialog', baseUrl).href);
  const trigger = page.getByRole('button', { name: 'Edit project' });
  await page.context().tracing.start({ screenshots: true, snapshots: true });
  const trace = await page.context().newCDPSession(page);
  await trace.send('Performance.enable');
  const before = await trace.send('Performance.getMetrics');
  await trigger.click();
  await page.keyboard.press('Escape');
  await trigger.click();
  await page.getByRole('dialog').waitFor();
  await page.getByRole('dialog').evaluate(async (dialog) => {
    await Promise.allSettled(dialog.getAnimations().map(animation => animation.finished));
  });
  const after = await trace.send('Performance.getMetrics');
  const counters = ['LayoutCount', 'RecalcStyleCount', 'LayoutDuration', 'RecalcStyleDuration', 'TaskDuration'];
  report.runs.push({
    scenario: 'dialog open, Escape, reopen',
    counters: Object.fromEntries(counters.map(name => [name,
      (after.metrics.find(metric => metric.name === name)?.value ?? 0)
      - (before.metrics.find(metric => metric.name === name)?.value ?? 0),
    ])),
  });
  await page.context().tracing.stop({ path: join(staging, 'dialog-trace.zip') });
  await page.close();

  const reduced = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 390, height: 900 } });
  await reduced.goto(new URL('#/dialog', baseUrl).href);
  const reducedTrigger = reduced.getByRole('button', { name: 'Edit project' });
  await reducedTrigger.click();
  const dialog = reduced.getByRole('dialog');
  await dialog.waitFor();
  const entryAnimation = await dialog.evaluate(element => getComputedStyle(element).animationName);
  await reduced.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  const focusRestored = await reducedTrigger.evaluate(element => element === document.activeElement);
  report.runs.push({ scenario: 'dialog reduced motion at 390px', entryAnimation, focusRestored });
  await reduced.close();

  await writeFile(join(staging, 'report.json'), JSON.stringify(report, null, 2) + '\n');
  await rename(staging, result);
  console.log(result);
} finally {
  await rm(staging, { recursive: true, force: true });
  await browser.close();
}
