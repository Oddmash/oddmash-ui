import { Button, Progress } from '@oddmash/ui';
import { useState, type CSSProperties } from 'react';
import type { RecipeProps } from './recipe-props';
import './recipes.scss';

export default function StepProgress({ value, t }: RecipeProps) {
  const [step, setStep] = useState(1);
  return (
    <div className="om-recipe">
      <Progress className="om-recipe-progress-native" aria-label={t('Import progress')} value={step} max={3} />
      <div className="om-recipe-progress" aria-hidden="true">
        <span style={{ '--recipe-duration': `${value}ms`, scale: `${step / 3} 1` } as CSSProperties} />
      </div>
      <span aria-hidden="true">{step} / 3</span>
      <div className="om-recipe-actions">
        <Button variant="secondary" aria-disabled={step === 1} onClick={() => {
          if (step > 1) setStep(step - 1);
        }}>{t('Previous step')}</Button>
        <Button aria-disabled={step === 3} onClick={() => {
          if (step < 3) setStep(step + 1);
        }}>{t('Next step')}</Button>
      </div>
    </div>
  );
}
