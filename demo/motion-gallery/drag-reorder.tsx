import { Button } from '@oddmash/ui';
import { useRef, useState, type CSSProperties } from 'react';
import type { RecipeProps } from './recipe-props';
import './recipes.scss';

const initial = ['Collect events', 'Review details', 'Export results'];

export default function DragReorder({ value, t }: RecipeProps) {
  const [items, setItems] = useState(initial);
  const [dragged, setDragged] = useState<string | null>(null);
  const [moved, setMoved] = useState<string | null>(null);
  const list = useRef<HTMLOListElement>(null);

  function move(from: number, to: number) {
    if (from === to || to < 0 || to >= items.length) return;
    const item = items[from];
    const next = items.filter(entry => entry !== item);
    next.splice(to, 0, item);
    setItems(next);
    setMoved(item);
  }

  return (
    <div className="om-recipe">
      <ol ref={list} className="om-recipe-reorder" style={{ '--recipe-duration': `${value}ms` } as CSSProperties}>
        {items.map((item, index) => (
          <li key={item} data-order={index} data-dragged={dragged === item}>
            <Button
              className="om-recipe-drag-handle"
              aria-label={`${t('Drag to reorder')}: ${t(item)}`}
              onPointerDown={event => {
                if (event.button !== 0 || !event.isPrimary) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                setDragged(item);
              }}
              onPointerUp={event => {
                if (dragged !== item) return;
                const target = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('li[data-order]');
                if (target && list.current?.contains(target)) move(index, Number(target.dataset.order));
                setDragged(null);
              }}
              onLostPointerCapture={() => setDragged(null)}
              onPointerCancel={() => setDragged(null)}
            ><span aria-hidden="true">⠿</span></Button>
            <span>{t(item)}</span>
            <Button variant="secondary" aria-label={`${t('Move up')}: ${t(item)}`} aria-disabled={index === 0} onClick={() => move(index, index - 1)}>↑</Button>
            <Button variant="secondary" aria-label={`${t('Move down')}: ${t(item)}`} aria-disabled={index === items.length - 1} onClick={() => move(index, index + 1)}>↓</Button>
          </li>
        ))}
      </ol>
      <span role="status">{moved && `${t(moved)} · ${t('Position')} ${items.indexOf(moved) + 1}`}</span>
    </div>
  );
}
