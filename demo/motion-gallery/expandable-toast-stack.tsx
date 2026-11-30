import { Button, ToastProvider, useToast } from '@oddmash/ui';
import type { CSSProperties } from 'react';
import type { RecipeProps } from './recipe-props';
import tokens from './gallery-tokens.json';
import './recipes.scss';

function Controls({ value, t }: RecipeProps) {
  const { showToast } = useToast();
  return (
    <Button onClick={event => {
      showToast({
        title: t('Changes saved'),
        description: t('The sample project is up to date.'),
        tone: 'success',
        duration: value,
        restoreFocusTo: event.currentTarget,
      });
    }}>{t('Add notification')}</Button>
  );
}

export default function ExpandableToastStack(props: RecipeProps) {
  return (
    <ToastProvider
      className="om-recipe-toast-viewport"
      dismissLabel={props.t('Dismiss notification')}
      style={{ '--recipe-toast-height-limit': tokens.toastHeightLimit } as CSSProperties}
    >
      <Controls {...props} />
    </ToastProvider>
  );
}
