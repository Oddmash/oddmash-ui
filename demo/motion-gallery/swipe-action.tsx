import { Button } from '@oddmash/ui';
import { SwipeAction } from '@oddmash/mobile-interactions/swipe-action';
import '@oddmash/mobile-interactions/styles.css';
import { useLayoutEffect, useRef, useState } from 'react';
import type { RecipeProps } from './recipe-props';
import './recipes.scss';

export default function SwipeActionRecipe({ value, t }: RecipeProps) {
  const [open, setOpen] = useState(false);
  const [archived, setArchived] = useState(false);
  const sample = useRef<HTMLDivElement>(null);
  const restoreFocus = useRef(false);

  useLayoutEffect(() => {
    if (!restoreFocus.current) return;
    restoreFocus.current = false;
    sample.current?.querySelector<HTMLButtonElement>('button')?.focus();
  }, [archived]);

  return (
    <div ref={sample} className="om-recipe-swipe">
      {archived ? (
        <Button onClick={() => {
          restoreFocus.current = true;
          setArchived(false);
        }}>{t('Restore sample')}</Button>
      ) : (
        <SwipeAction
          open={open}
          onOpenChange={setOpen}
          actionWidth={value}
          label={t('Show actions')}
          actions={<Button onClick={() => {
            restoreFocus.current = true;
            setOpen(false);
            setArchived(true);
          }}>{t('Archive')}</Button>}
        >
          {t('Interaction log')}
        </SwipeAction>
      )}
      <span role="status">{archived ? t('Sample entry archived') : ''}</span>
    </div>
  );
}
