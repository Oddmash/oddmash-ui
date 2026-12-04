import type { TransformedToken } from 'style-dictionary/types';

const colors = {
  background: 'color.bg',
  surface: 'color.surface',
  text: 'color.text',
  muted: 'color.muted',
  border: 'color.border',
  action: 'color.action',
  onAction: 'color.on-action',
} as const;

const dimensions = {
  spacing: 'space.md',
  cardPadding: 'space.lg',
  cornerRadius: 'radius.lg',
  touchTarget: 'control.touch-target',
} as const;

type Theme = 'light' | 'dark';
type Values = Record<Theme, ReadonlyMap<string, TransformedToken>>;
const header = '// Generated from tokens JSON. Run pnpm run tokens.';
const colorByte = (value: number) => Math.round(value * 255).toString(16).padStart(2, '0');
const isColorChannel = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1;

export const nativeTokenFiles = (themes: Values): Record<string, string> => {
  const palettes = Object.entries(themes).map(([theme, tokens]) => ({
    theme,
    values: Object.entries(colors).map(([name, path]) => {
      const token = tokens.get(path);
      const value = token?.$value;
      if (token?.$type !== 'color' || value?.colorSpace !== 'srgb'
        || !Array.isArray(value.components) || value.components.length !== 3
        || !value.components.every(isColorChannel) || !isColorChannel(value.alpha)) {
        throw new Error(`Invalid native color: ${theme} ${path}`);
      }
      const argb = [value.alpha, ...value.components].map(colorByte).join('');
      return [name, `0x${argb}`] as const;
    }),
  }));
  const metrics = Object.entries(dimensions).map(([name, path]) => {
    const token = themes.light.get(path);
    const value = token?.$value;
    const dark = themes.dark.get(path)?.$value;
    if (token?.$type !== 'dimension' || value?.unit !== 'px'
      || !Number.isFinite(value.value) || value.value <= 0
      || dark?.value !== value.value || dark?.unit !== value.unit) {
      throw new Error(`Invalid native dimension: ${path}`);
    }
    return [name, value.value] as const;
  });

  return {
    'packages/native-apple/Sources/OddmashUI/GeneratedTokens.swift': `${header}
enum GeneratedTokens {
${palettes.map(({ theme, values }) => `    static let ${theme} = OddmashPalette(
${values.map(([name, value]) => `        ${name}: ${value}`).join(',\n')}
    )`).join('\n')}
${metrics.map(([name, value]) => `    static let ${name}: Double = ${value}`).join('\n')}
}
`,
    'packages/native-android/ui/src/main/java/com/oddmash/ui/GeneratedTokens.kt': `${header}
package com.oddmash.ui

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

internal object GeneratedTokens {
${palettes.map(({ theme, values }) => `    val ${theme} = OddmashPalette(
${values.map(([name, value]) => `        ${name} = Color(${value}),`).join('\n')}
    )`).join('\n')}
${metrics.map(([name, value]) => `    val ${name} = ${value}.dp`).join('\n')}
}
`,
    'packages/native-flutter/lib/src/generated_tokens.dart': `${header}
part of 'theme.dart';

${palettes.map(({ theme, values }) => `const _${theme} = OddmashPalette(
${values.map(([name, value]) => `  ${name}: Color(${value}),`).join('\n')}
);`).join('\n')}
${metrics.map(([name, value]) => `const double _${name} = ${value};`).join('\n')}
`,
  };
};
