import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

export const classifyBrowserScope = ({ event, baseRef, paths }) => {
  const full = event !== 'pull_request' || baseRef !== 'develop';
  const unitOnly = paths.length > 0 && paths.every(path => /^tests\/[^/]+\.test\.tsx?$/.test(path));
  return { full, browser: full || !unitOnly };
};

const mobilePath = /^(packages\/mobile\/|src\/|tokens\/|scripts\/|package\.json$|pnpm-lock\.yaml$|pnpm-workspace\.yaml$|tsup\.config\.ts$|tsconfig\.json$|eslint\.config\.js$|\.github\/workflows\/ci\.yml$)/;
export const requiresMobileChecks = (event, paths) =>
  event !== 'pull_request' || paths.some(path => mobilePath.test(path));

const nativePath = /^(packages\/native-(apple|android|flutter)\/|tokens\/|scripts\/(native-tokens|tokens)\.ts$|scripts\/ci-browser-scope(\.test)?\.mjs$|\.github\/workflows\/(ci|native)\.yml$)/;
export const requiresNativeChecks = (event, paths) =>
  event !== 'pull_request' || paths.some(path => nativePath.test(path));

export const readPullRequestPaths = (baseSha, cwd = process.cwd()) => {
  if (!/^[a-f0-9]{40}$/i.test(baseSha ?? '')) throw Error('Expected explicit PR base SHA');
  return execFileSync('git', ['diff', '--no-renames', '--name-only', '-z', baseSha, 'HEAD'], { cwd, encoding: 'utf8' }).split('\0').filter(Boolean);
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const event = process.env.CI_EVENT;
  const baseRef = process.env.CI_BASE_REF;
  const paths = event === 'pull_request'
    ? readPullRequestPaths(process.env.CI_BASE_SHA)
    : [];
  const scope = {
    ...classifyBrowserScope({ event, baseRef, paths }),
    mobile: requiresMobileChecks(event, paths),
    native: requiresNativeChecks(event, paths),
  };
  for (const [key, value] of Object.entries(scope)) appendFileSync(process.env.GITHUB_OUTPUT, `${key}=${value}\n`);
  console.log(JSON.stringify(scope));
}
