import { Button } from '@oddmash/ui';
import { useState } from 'react';
import type { RecipeProps } from './recipe-props';
import './recipes.scss';

export default function MagneticButton({ value, t }: RecipeProps) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [activated, setActivated] = useState(false);
  const reset = () => setOffset({ x: 0, y: 0 });
  return (
    <div className="om-recipe">
      <Button
        onPointerMove={event => {
          if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
          const { x, y, width, height } = event.currentTarget.getBoundingClientRect();
          setOffset({
            x: Math.max(-1, Math.min(1, 2 * (event.clientX - x) / width - 1)) * value,
            y: Math.max(-1, Math.min(1, 2 * (event.clientY - y) / height - 1)) * value,
          });
        }}
        onPointerLeave={reset}
        onBlur={reset}
        onClick={() => setActivated(previous => !previous)}
        aria-pressed={activated}
      >
        <span className="om-recipe-magnetic-label" style={{ translate: `${offset.x}px ${offset.y}px` }}>{t('Pin preview')}</span>
      </Button>
    </div>
  );
}
