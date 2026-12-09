import { useEffect, useState } from 'react';
import { Avatar, Badge, Card, Separator, SummaryList, Table } from '@oddmash/ui';
import type { ComponentId } from './content';
import type { MobileGalleryId } from './gallery-mobile-examples';
import { useLocale } from './locale';
import previewTokens from './preview-tokens.json';

export type PreviewId = Exclude<ComponentId, 'date-picker' | 'date-range-picker' | 'date-select'> | MobileGalleryId;

const passiveIds = ['card', 'badge', 'summary-list', 'avatar', 'separator', 'table'] as const;
type PassiveId = (typeof passiveIds)[number];
const passiveReplayIds = new Set<PreviewId>(passiveIds);
export const usesPassiveReplay = (id: PreviewId): id is PassiveId => passiveReplayIds.has(id);

export const useGalleryReplayStep = (running: boolean) => {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setStep(next => (next + 1) % previewTokens.galleryStepDurations.length),
      previewTokens.galleryStepDurations[step]);
    return () => window.clearTimeout(timer);
  }, [running, step]);

  return step;
};

export const PassiveReplayPreview = ({ id, step }: { id: PassiveId; step: number }) => {
  const { t } = useLocale();
  const changed = step === 1 || step === 2;
  switch (id) {
    case 'card':
      return <Card className="gallery-sample-card"><strong>Interaction Inspector</strong>
        <Badge tone={changed ? 'success' : 'neutral'}>{t(changed ? 'Active' : 'Project updated')}</Badge></Card>;
    case 'badge':
      return <Badge tone={step === 1 ? 'warning' : step === 2 ? 'success' : 'neutral'}>
        {t(step === 1 ? 'Loading' : step === 2 ? 'Success' : 'Notice')}
      </Badge>;
    case 'summary-list':
      return <SummaryList items={[
        { id: 'environment', label: t('Environment'), value: t(changed ? 'Production' : 'Staging') },
        { id: 'project', label: t('Project name'), value: 'Interaction Inspector' },
      ]} />;
    case 'avatar':
      return <div className="example-choice"><Avatar label={t(changed ? 'Design team' : 'Project')}>{changed ? 'DT' : 'OM'}</Avatar>
        <span>{t(changed ? 'Design team' : 'Project')}</span></div>;
    case 'separator':
      return <div className="gallery-sample-card"><span>{t('Project')}</span><Separator />
        {changed && <><span>{t('Documentation')}</span><Separator /></>}<span>{t('Usage guide')}</span></div>;
    case 'table':
      return <Table><caption>{t('Recorded events')}</caption>
        <thead><tr><th scope="col">{t('Event')}</th><th scope="col">{t('Target')}</th></tr></thead>
        <tbody><tr><td>focusin</td><td>{t('Project name')}</td></tr>
          {changed && <tr><td>click</td><td>{t('Save project')}</td></tr>}</tbody></Table>;
  }
};
