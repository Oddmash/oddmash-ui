import { ToggleGroup, ToggleGroupItem } from '@oddmash/ui';
import { useState, type CSSProperties } from 'react';
import type { RecipeProps } from './recipe-props';
import tokens from './gallery-tokens.json';
import './recipes.scss';

const segments = ['Overview', 'Details', 'Activity'] as const;

export default function SegmentedIndicator({ value, t }: RecipeProps) {
  const [selected, setSelected] = useState<string>(segments[0]);
  const index = segments.findIndex(segment => segment === selected);
  return (
    <ToggleGroup
      type="single"
      aria-label={t('Project view')}
      value={selected}
      onValueChange={next => { if (next) setSelected(next); }}
      className="om-recipe-segments"
      style={{
        '--recipe-duration': `${value}ms`,
        '--recipe-indicator': `${index * 100}%`,
        '--recipe-indicator-layer': tokens.indicatorLayer,
      } as CSSProperties}
    >
      {segments.map(segment => <ToggleGroupItem key={segment} value={segment}>{t(segment)}</ToggleGroupItem>)}
    </ToggleGroup>
  );
}
