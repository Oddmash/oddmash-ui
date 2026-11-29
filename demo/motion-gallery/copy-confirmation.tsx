import { Button } from '@oddmash/ui';
import { useEffect, useRef, useState } from 'react';
import type { RecipeProps } from './recipe-props';
import './recipes.scss';

export default function CopyConfirmation({ value, t }: RecipeProps) {
  const [status, setStatus] = useState<{ attempt: number; result: 'copied' | 'failed' } | null>(null);
  const generation = useRef(0);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => {
    generation.current++;
    window.clearTimeout(timer.current);
  }, []);

  async function copy() {
    const attempt = ++generation.current;
    window.clearTimeout(timer.current);
    setStatus(null);
    try {
      await navigator.clipboard.writeText('project/interaction-log');
      if (attempt !== generation.current) return;
      setStatus({ attempt, result: 'copied' });
      timer.current = window.setTimeout(() => setStatus(null), value);
    } catch {
      if (attempt === generation.current) setStatus({ attempt, result: 'failed' });
    }
  }

  return (
    <div className="om-recipe">
      <code>project/interaction-log</code>
      <Button onClick={copy}>{t('Copy path')}</Button>
      <span role="status">
        {status && <span key={status.attempt}>{t(status.result === 'copied' ? 'Path copied' : 'Could not copy. Try again.')}</span>}
      </span>
    </div>
  );
}
