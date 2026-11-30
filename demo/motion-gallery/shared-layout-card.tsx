import { Button, Card } from '@oddmash/ui';
import { useId, useState, type CSSProperties } from 'react';
import type { RecipeProps } from './recipe-props';
import './recipes.scss';

export default function SharedLayoutCard({ value, t }: RecipeProps) {
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  return (
    <Card className="om-recipe-layout-card" data-expanded={expanded} style={{ '--recipe-duration': `${value}ms` } as CSSProperties}>
      <span className="om-recipe-layout-mark" aria-hidden="true" />
      <strong>{t('Project summary')}</strong>
      <Button variant="secondary" aria-expanded={expanded} aria-controls={id} onClick={() => setExpanded(!expanded)}>
        {t(expanded ? 'Hide details' : 'Show details')}
      </Button>
      <p id={id} hidden={!expanded}>{t('Review the latest interaction data before exporting.')}</p>
    </Card>
  );
}
