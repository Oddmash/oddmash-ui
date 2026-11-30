import { chromium } from '@playwright/test';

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
        session.on('Network.requestWillBeSent', ({ request, wallTime }) => {
          if (previewChunk.test(new URL(request.url).pathname)) previewRequests.push(wallTime * 1000);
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

        await link.hover();
        await link.click();
        await page.getByRole('switch').waitFor();
        const { activatedAt, previewReadyMs } = await page.evaluate(() => {
          const [activation] = performance.getEntriesByName('motion-gallery:recipe-activation', 'mark');
          if (!activation) throw new Error('The browser did not record recipe activation.');
          return {
            activatedAt: performance.timeOrigin + activation.startTime,
            previewReadyMs: Math.round(performance.now() - activation.startTime),
          };
        });
        const prematurePreviewRequests = previewRequests.filter(startedAt => startedAt < activatedAt).length;
        const selectedPreviewRequests = previewRequests.length - prematurePreviewRequests;
        if (prematurePreviewRequests || !selectedPreviewRequests) {
          throw new Error('The Spring switch chunk must load only after selecting its recipe.');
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
          previewReadyMs,
          prematurePreviewRequests,
          selectedPreviewRequests,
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
