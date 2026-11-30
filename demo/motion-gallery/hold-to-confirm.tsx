import { Button } from '@oddmash/ui';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { RecipeProps } from './recipe-props';
import './recipes.scss';

export default function HoldToConfirm({ value, t }: RecipeProps) {
  const [holding, setHolding] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [cleared, setCleared] = useState(false);
  const press = useRef<{ pointerId: number; readyAt: number } | null>(null);
  const primary = useRef<HTMLButtonElement>(null);
  const confirm = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (confirming) confirm.current?.focus();
  }, [confirming]);

  function cancelHold() {
    press.current = null;
    setHolding(false);
  }

  function clearHistory() {
    cancelHold();
    setCleared(true);
    setConfirming(false);
    primary.current?.focus();
  }

  return (
    <div className="om-recipe">
      <Button
        ref={primary}
        className="om-recipe-hold"
        data-holding={holding}
        style={{ '--recipe-duration': `${value}ms` } as CSSProperties}
        onPointerDown={event => {
          if (cleared || press.current || !event.isPrimary || event.button !== 0) return;
          press.current = { pointerId: event.pointerId, readyAt: performance.now() + value };
          setHolding(true);
        }}
        onPointerMove={event => {
          if (press.current?.pointerId !== event.pointerId) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          if (event.clientX < bounds.left || event.clientX > bounds.right ||
              event.clientY < bounds.top || event.clientY > bounds.bottom) cancelHold();
        }}
        onPointerUp={event => {
          const active = press.current;
          if (!active || active.pointerId !== event.pointerId) return;
          const bounds = event.currentTarget.getBoundingClientRect();
          const inside = event.clientX >= bounds.left && event.clientX <= bounds.right &&
            event.clientY >= bounds.top && event.clientY <= bounds.bottom;
          if (inside && performance.now() >= active.readyAt) clearHistory();
          else cancelHold();
        }}
        onPointerLeave={event => { if (press.current?.pointerId === event.pointerId) cancelHold(); }}
        onPointerCancel={event => { if (press.current?.pointerId === event.pointerId) cancelHold(); }}
        onContextMenu={event => { if (holding) event.preventDefault(); }}
        onBlur={cancelHold}
        onClick={event => { if (!cleared && event.detail === 0) setConfirming(true); }}
        aria-disabled={cleared}
      >
        {t('Hold to clear')}
      </Button>
      {!confirming && !cleared && (
        <Button variant="secondary" onClick={() => setConfirming(true)}>{t('Clear without holding')}</Button>
      )}
      {confirming && (
        <div className="om-recipe-actions" onKeyDown={event => {
          if (event.key === 'Escape') {
            setConfirming(false);
            primary.current?.focus();
          }
        }}>
          <Button ref={confirm} onClick={clearHistory} onKeyDown={event => {
            if (event.key === 'Enter' && event.repeat) event.preventDefault();
          }}>{t('Confirm clear')}</Button>
          <Button variant="secondary" onClick={() => {
            setConfirming(false);
            primary.current?.focus();
          }}>{t('Cancel')}</Button>
        </div>
      )}
      <span role="status">{cleared ? t('Sample history cleared') : ''}</span>
    </div>
  );
}
