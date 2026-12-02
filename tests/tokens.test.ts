import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { it, expect } from 'vitest';

it('rejects stale output, broken aliases and theme drift; regenerates after JSON edits', () => {
  const cwd = mkdtempSync(join(tmpdir(), 'oddmash-tokens-'));
  const run = (...args: string[]) => spawnSync(process.execPath, ['--import', import.meta.resolve('tsx'), resolve('scripts/tokens.ts'), ...args], { cwd, encoding: 'utf8' });
  try {
    cpSync('tokens', join(cwd, 'tokens'), { recursive: true });
    cpSync('src/generated', join(cwd, 'src/generated'), { recursive: true });
    const nativeOutputs = [
      'packages/native-apple/Sources/OddmashUI/GeneratedTokens.swift',
      'packages/native-android/ui/src/main/java/com/oddmash/ui/GeneratedTokens.kt',
      'packages/native-flutter/lib/src/generated_tokens.dart',
    ];
    for (const output of nativeOutputs) {
      const target = join(cwd, output);
      mkdirSync(dirname(target), { recursive: true });
      cpSync(output, target);
    }
    expect(run('--check').status).toBe(0);
    const nativeFile = join(cwd, nativeOutputs[1]);
    writeFileSync(nativeFile, '// stale');
    expect(run('--check').stderr).toContain('GeneratedTokens.kt is stale');
    expect(run().status).toBe(0);
    const primitive = join(cwd, 'tokens/primitive.json');
    const updated = JSON.parse(readFileSync(primitive, 'utf8'));
    updated.primitive.radius.lg.$value.value = 19;
    writeFileSync(primitive, JSON.stringify(updated));
    expect(run('--check').status).not.toBe(0);
    expect(run().status).toBe(0);
    expect(run('--check').status).toBe(0);
    expect(readFileSync(nativeFile, 'utf8')).toContain('val cornerRadius = 19.dp');
    const darkFile = join(cwd, 'tokens/semantic/dark.json');
    const dark = readFileSync(darkFile, 'utf8');
    writeFileSync(darkFile, dark.replace('{primitive.color.night}', '{primitive.color.missing}'));
    expect(run().status).not.toBe(0);
    writeFileSync(darkFile, dark.replace('"bg":', '"background":'));
    expect(run().status).not.toBe(0);
  } finally { rmSync(cwd, { recursive: true, force: true }); }
}, 20_000);

it('exposes the same role-based radius scale in both themes', () => {
  const { primitive } = JSON.parse(readFileSync('tokens/primitive.json', 'utf8'));
  const expected = { sm: 6, md: 8, lg: 12, xl: 16, '2xl': 24, pill: 999 };
  for (const [key, value] of Object.entries(expected)) {
    expect(primitive.radius[key].$value.value).toBe(value);
    for (const theme of ['light', 'dark']) {
      const { semantic } = JSON.parse(readFileSync(`tokens/semantic/${theme}.json`, 'utf8'));
      expect(semantic.radius[key].$value).toBe(`{primitive.radius.${key}}`);
    }
  }
});
