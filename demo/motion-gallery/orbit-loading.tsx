import { Button } from '@oddmash/ui';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { RecipeProps } from './recipe-props';
import './recipes.scss';

export default function OrbitLoading({ value, t, replay = 0 }: RecipeProps) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready'>(replay ? 'loading' : 'idle');
  const [initialDuration] = useState(value);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (replay) timer.current = window.setTimeout(() => setStatus('ready'), initialDuration);
    return () => window.clearTimeout(timer.current);
  }, [initialDuration, replay]);
  return (
    <div className="om-recipe">
      <Button aria-disabled={status === 'loading'} onClick={() => {
        if (status === 'loading') return;
        setStatus('loading');
        timer.current = window.setTimeout(() => setStatus('ready'), value);
      }}>{t('Load preview')}</Button>
      <span role="status" className="om-recipe-actions">
        {status === 'loading' && (
          <><span aria-hidden="true" className="om-recipe-orbit" style={{ '--recipe-duration': `${value}ms` } as CSSProperties} />{t('Loading preview')}</>
        )}
        {status === 'ready' && t('Preview ready')}
      </span>
    </div>
  );
}
