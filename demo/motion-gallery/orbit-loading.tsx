import { Button } from '@oddmash/ui';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { RecipeProps } from './recipe-props';
import './recipes.scss';

export default function OrbitLoading({ value, t }: RecipeProps) {
  const [run, setRun] = useState<{ id: number; duration: number } | null>(null);
  const [completed, setCompleted] = useState(0);
  const indicator = useRef<HTMLSpanElement>(null);
  const loading = run && run.id !== completed;
  const activeRun = loading ? run.id : null;

  useEffect(() => {
    if (!run) return;
    const timer = window.setTimeout(() => setCompleted(run.id), run.duration);
    return () => window.clearTimeout(timer);
  }, [run]);

  useEffect(() => {
    const orbit = indicator.current;
    if (activeRun === null || !orbit) return;

    const ownerDocument = orbit.ownerDocument;
    const Observer = ownerDocument.defaultView?.IntersectionObserver;
    let inView = !Observer;
    const syncAnimation = () => {
      orbit.style.animationPlayState = inView && ownerDocument.visibilityState !== 'hidden' ? 'running' : 'paused';
    };
    const observer = Observer && new Observer(([entry]) => {
      if (!entry) return;
      inView = entry.isIntersecting;
      syncAnimation();
    });
    observer?.observe(orbit);
    ownerDocument.addEventListener('visibilitychange', syncAnimation);
    syncAnimation();

    return () => {
      observer?.disconnect();
      ownerDocument.removeEventListener('visibilitychange', syncAnimation);
    };
  }, [activeRun]);

  return (
    <div className="om-recipe">
      <Button onClick={() => setRun(previous => ({ id: (previous?.id ?? 0) + 1, duration: value }))}>
        {t(run ? 'Replay animation' : 'Load preview')}
      </Button>
      <span role="status" className="om-recipe-actions">
        {loading && (
          <span key={run.id} className="om-recipe-actions">
            <span
              ref={indicator}
              aria-hidden="true"
              className="om-recipe-orbit"
              style={{ '--recipe-duration': `${run.duration}ms`, animationPlayState: 'paused' } as CSSProperties}
            />
            {t('Loading preview')}
          </span>
        )}
        {run && !loading && t('Preview ready')}
      </span>
    </div>
  );
}
