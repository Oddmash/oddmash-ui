import { Button } from '@oddmash/ui';
import { SwipeAction } from '@oddmash/mobile-interactions/swipe-action';
import '@oddmash/mobile-interactions/styles.css';
import { useState } from 'react';
import type { RecipeProps } from './recipe-props';
import './recipes.scss';

export default function SwipeActionRecipe({ value, t }: RecipeProps) {
  const [open, setOpen] = useState(false);
  const [archived, setArchived] = useState(false);
  return (
    <div className="om-recipe-swipe">
      <SwipeAction
        open={open && !archived}
        onOpenChange={setOpen}
        actionWidth={value}
        label={t('Show actions')}
        actions={<Button onClick={() => {
          setOpen(false);
          setArchived(true);
        }}>{t('Archive')}</Button>}
      >
        {t('Interaction log')}
      </SwipeAction>
      <span role="status">{archived ? t('Sample entry archived') : ''}</span>
    </div>
  );
}
