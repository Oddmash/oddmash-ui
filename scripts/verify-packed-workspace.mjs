import { execFileSync } from 'node:child_process';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = new URL('../', import.meta.url);
const uiManifest = JSON.parse(await readFile(new URL('package.json', root), 'utf8'));
const scratch = await mkdtemp(join(tmpdir(), 'oddmash-packed-workspace-'));

const smoke = `
  import assert from 'node:assert/strict';
  import { access } from 'node:fs/promises';
  import { createElement, version } from 'react';
  import { renderToString } from 'react-dom/server';
  import { Button, Slider, SwipeAction } from '@oddmash/ui';
  import { Button as ButtonSubpath } from '@oddmash/ui/button';

  assert.equal(Button, ButtonSubpath);
  assert.match(renderToString(createElement(Button, null, 'Save')), /Save/);
  assert.match(renderToString(createElement(Slider, { defaultValue: 6, 'aria-label': 'Volume' })), /type="range"/);
  assert.match(renderToString(createElement(SwipeAction, { actions: 'Archive' }, 'Log')), /Log/);

  for (const entry of ['action-sheet', 'adaptive-dialog', 'bottom-navigation', 'bottom-sheet', 'pull-to-refresh', 'swipe-action']) {
    assert(Object.keys(await import('@oddmash/ui/' + entry)).length > 0);
  }
  for (const css of ['@oddmash/ui/styles.css', '@oddmash/ui/tokens.css']) {
    await access(new URL(import.meta.resolve(css)));
  }
  console.log('React ' + version + ': packed exports, styles and SSR passed.');
`;

try {
  execFileSync('pnpm', ['run', 'build'], { cwd: root, stdio: 'inherit' });
  execFileSync('pnpm', ['pack', '--pack-destination', scratch], { cwd: root, stdio: 'inherit' });
  const archive = join(scratch, `${uiManifest.name.slice(1).replace('/', '-')}-${uiManifest.version}.tgz`);
  for (const react of ['18.3.1', '19.3.1']) {
    const cwd = join(scratch, `react-${react}`);
    await mkdir(cwd);
    await writeFile(join(cwd, 'package.json'), '{"private":true}\n');
    await writeFile(join(cwd, 'verify.mjs'), smoke);
    execFileSync('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund', `react@${react}`, `react-dom@${react}`, archive], { cwd, stdio: 'inherit' });
    execFileSync(process.execPath, ['verify.mjs'], { cwd, stdio: 'inherit' });
  }
} finally {
  await rm(scratch, { recursive: true, force: true });
}
