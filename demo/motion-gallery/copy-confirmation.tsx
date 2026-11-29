import { Button } from '@oddmash/ui';
import { useEffect, useRef, useState } from 'react';
import type { RecipeProps } from './recipe-props';
import './recipes.scss';

export default function CopyConfirmation({ value, t }: RecipeProps) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const generation = useRef(0);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => {
    generation.current++;
    window.clearTimeout(timer.current);
  }, []);

  async function copy() {
    const attempt = ++generation.current;
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText('project/interaction-log');
      if (attempt !== generation.current) return;
      setStatus('copied');
      timer.current = window.setTimeout(() => setStatus('idle'), value);
    } catch {
      if (attempt === generation.current) setStatus('failed');
    }
  }

  return (
    <div className="om-recipe">
      <code>project/interaction-log</code>
      <Button onClick={copy}>{t('Copy path')}</Button>
      <span role="status">
        {status === 'copied' ? t('Path copied') : status === 'failed' ? t('Could not copy. Try again.') : ''}
      </span>
    </div>
  );
}
