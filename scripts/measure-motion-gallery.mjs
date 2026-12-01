import { chromium, expect } from '@playwright/test';

const [url = 'http://127.0.0.1:4173/', repeats = '5'] = process.argv.slice(2);
const sampleCount = Number(repeats);
if (!Number.isInteger(sampleCount) || sampleCount < 1) {
  throw new Error('Provide a positive number of samples.');
}
const base = new URL(url.endsWith('/') ? url : url + '/');
const revisionResponse = await fetch(new URL('audit-revision.txt', base));
const revision = (await revisionResponse.text()).trim();
if (!revisionResponse.ok || !/^[0-9a-f]{40}$/.test(revision)) {
  throw new Error('Serve an audit-revision.txt file with the exact built commit.');
}

const idleWindowMs = 1000;
const previewChunk = /\/assets\/spring-switch-[^/]+\.js$/;
const offscreenChunk = /\/assets\/elastic-drag-[^/]+\.js$/;
const metric = (result, name) => {
  const entry = result.metrics.find(candidate => candidate.name === name);
  if (!entry) throw new Error(`Chromium did not expose ${name}`);
  return entry.value;
};
const milliseconds = seconds => Math.round(seconds * 100000) / 100;

const browser = await chromium.launch({ channel: 'chromium' });
const samples = [];
try {
  for (const width of [320, 1440]) {
    for (let index = 0; index < sampleCount; index++) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'no-preference' });
      try {
        const session = await page.context().newCDPSession(page);
        const previewRequests = [];
        const offscreenRequests = [];
        session.on('Network.requestWillBeSent', ({ request, wallTime }) => {
          const path = new URL(request.url).pathname;
          if (previewChunk.test(path)) previewRequests.push(wallTime * 1000);
          if (offscreenChunk.test(path)) offscreenRequests.push(path);
        });
        await session.send('Network.enable');
        await page.addInitScript(() => {
          window.addEventListener('click', event => {
            const anchor = event.target instanceof Element && event.target.closest('a');
            if (anchor?.hash === '#/motion-gallery/spring-switch') {
              performance.mark('motion-gallery:recipe-activation', { startTime: event.timeStamp });
            }
          }, { capture: true });
        });
        await page.goto(new URL('#/motion-gallery', base).href);
        const link = page.getByRole('link', { name: 'Spring switch', exact: true });
        await link.waitFor();
        const galleryReadyMs = await page.evaluate(() => Math.round(performance.now()));

        const inlinePreview = page.locator('[data-recipe-preview="spring-switch"]');
        await inlinePreview.scrollIntoViewIfNeeded();
        await inlinePreview.getByRole('switch').waitFor();
        const inlineReadyMs = await page.evaluate(() => Math.round(performance.now()));
        await link.hover();

        const offscreenPreview = page.locator('[data-recipe-preview="elastic-drag"]');
        const isBelowViewport = await offscreenPreview.evaluate(element =>
          element.getBoundingClientRect().top >= window.innerHeight);
        if (!isBelowViewport) throw new Error('Elastic drag must be below the viewport for this capture.');
        if (previewRequests.length !== 1) {
          throw new Error('The visible card must load its runtime without fetching raw recipe source.');
        }

        await link.click();
        await page.locator('.gallery-preview').getByRole('switch').waitFor();
        const { activatedAt, previewReadyMs } = await page.evaluate(() => {
          const [activation] = performance.getEntriesByName('motion-gallery:recipe-activation', 'mark');
          if (!activation) throw new Error('The browser did not record recipe activation.');
          return {
            activatedAt: performance.timeOrigin + activation.startTime,
            previewReadyMs: Math.round(performance.now() - activation.startTime),
          };
        });
        const source = page.getByRole('button', { name: 'Copy source spring-switch.tsx', exact: true });
        await expect(source).toBeEnabled();
        const inlineRequests = previewRequests.filter(startedAt => startedAt < activatedAt).length;
        const detailRequests = previewRequests.length - inlineRequests;
        if (inlineRequests !== 1 || detailRequests !== 1) {
          throw new Error('Opening detail must reuse the runtime and request its raw source once.');
        }
        if (offscreenRequests.length) {
          throw new Error('The offscreen Elastic drag preview or source loaded without interaction.');
        }

        await session.send('Performance.enable');
        const before = await session.send('Performance.getMetrics');
        const runningAnimations = await page.locator('.gallery-preview').evaluate(async (preview, windowMs) => {
          const delay = Math.ceil(windowMs / 10);
          let maxRunning = 0;
          for (let i = 0; i < 10; i++) {
            await new Promise(resolve => window.setTimeout(resolve, delay));
            maxRunning = Math.max(maxRunning, preview.getAnimations({ subtree: true })
              .filter(animation => animation.playState === 'running').length);
          }
          return maxRunning;
        }, idleWindowMs);
        const after = await session.send('Performance.getMetrics');
        if (runningAnimations !== 0) throw new Error('An idle preview kept animating.');
        samples.push({
          width,
          galleryReadyMs,
          inlineReadyMs,
          previewReadyMs,
          inlineRequests,
          detailRequests,
          offscreenRequests: offscreenRequests.length,
          idle: {
            taskMs: milliseconds(metric(after, 'TaskDuration') - metric(before, 'TaskDuration')),
            layouts: metric(after, 'LayoutCount') - metric(before, 'LayoutCount'),
            styles: metric(after, 'RecalcStyleCount') - metric(before, 'RecalcStyleCount'),
            runningAnimations,
          },
        });
      } finally {
        await page.close();
      }
    }
  }
  console.log(JSON.stringify({ revision, chromium: browser.version(), idleWindowMs, samples }, null, 2));
} finally {
  await browser.close();
}
