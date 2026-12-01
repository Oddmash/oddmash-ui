import { Button } from '@oddmash/ui';
import { useRef, useState, type CSSProperties } from 'react';
import type { RecipeProps } from './recipe-props';
import './recipes.scss';

export default function ElasticDrag({ value, t }: RecipeProps) {
  const [offset, setOffset] = useState(0);
  const start = useRef<number | null>(null);
  const [dragging, setDragging] = useState(false);
  function release() {
    start.current = null;
    setDragging(false);
    setOffset(0);
  }
  return (
    <div className="om-recipe-elastic">
      <Button
        className="om-recipe-drag-handle"
        style={{ '--recipe-duration': `${value}ms`, '--recipe-offset': `${offset}px` } as CSSProperties}
        data-dragging={dragging}
        onPointerDown={event => {
          if (event.button !== 0 || !event.isPrimary) return;
          start.current = event.clientX;
          event.currentTarget.setPointerCapture(event.pointerId);
          setDragging(true);
        }}
        onPointerMove={event => {
          if (start.current === null || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
          const delta = event.clientX - start.current;
          setOffset(Math.sign(delta) * Math.min(40, Math.sqrt(Math.abs(delta)) * 3));
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
        onKeyDown={event => {
          if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
            event.preventDefault();
            setOffset(event.key === 'ArrowLeft' ? -24 : 24);
          } else if (event.key === 'Escape') release();
        }}
        onKeyUp={event => { if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') release(); }}
        onBlur={release}
      >{t('Drag or use arrow keys')}</Button>
    </div>
  );
}
