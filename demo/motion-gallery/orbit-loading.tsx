import { Button } from '@oddmash/ui';
import { useEffect, useState, type CSSProperties } from 'react';
import type { RecipeProps } from './recipe-props';
import './recipes.scss';

export default function OrbitLoading({ value, t }: RecipeProps) {
  const [run, setRun] = useState<{ id: number; duration: number } | null>(null);
  const [completed, setCompleted] = useState(0);
  const loading = run && run.id !== completed;

  useEffect(() => {
    if (!run) return;
    const timer = window.setTimeout(() => setCompleted(run.id), run.duration);
    return () => window.clearTimeout(timer);
  }, [run]);

  return (
    <div className="om-recipe">
      <Button onClick={() => setRun(previous => ({ id: (previous?.id ?? 0) + 1, duration: value }))}>
        {t(run ? 'Replay animation' : 'Load preview')}
      </Button>
      <span role="status" className="om-recipe-actions">
        {loading && (
          <span key={run.id} className="om-recipe-actions">
            <span aria-hidden="true" className="om-recipe-orbit" style={{ '--recipe-duration': `${run.duration}ms` } as CSSProperties} />
            {t('Loading preview')}
          </span>
        )}
        {run && !loading && t('Preview ready')}
      </span>
    </div>
  );
}
