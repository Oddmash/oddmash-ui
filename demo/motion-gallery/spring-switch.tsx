import { Switch } from '@oddmash/ui';
import type { CSSProperties } from 'react';
import type { RecipeProps } from './recipe-props';
import './recipes.scss';

export default function SpringSwitch({ value, t }: RecipeProps) {
  return (
    <label className="om-recipe-switch">
      <Switch
        className="om-recipe-spring"
        style={{ '--recipe-duration': `${value}ms` } as CSSProperties}
      />
      {t('Capture interactions')}
    </label>
  );
}
