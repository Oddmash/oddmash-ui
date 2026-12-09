import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react';
import { DateCalendar, Select, Textarea } from '@oddmash/ui';
import { pickerLabels } from './component-previews';
import { useLocale } from './locale';

export type LiveReplayPilotId = 'textarea' | 'select' | 'date-calendar';

export const isLiveReplayPilot = (id: string): id is LiveReplayPilotId =>
  id === 'textarea' || id === 'select' || id === 'date-calendar';

export const useLiveReplayInteraction = (stage: RefObject<HTMLDivElement | null>, enabled: boolean) => {
  const pointer = useRef<number | null>(null);
  const [pointerEngaged, setPointerEngaged] = useState(false);
  const [pointerHeld, setPointerHeld] = useState(false);
  const [focusOrPopup, setFocusOrPopup] = useState(false);

  useEffect(() => {
    const root = stage.current;
    if (!enabled || !root) return;
    const owner = root.ownerDocument;
    let subscribed = true;
    const inspect = () => {
      if (!subscribed) return;
      // An expanded trigger still owns the interaction when its list is rendered elsewhere.
      setFocusOrPopup(root.contains(owner.activeElement) ||
        root.querySelector('[aria-controls][aria-expanded="true"]') !== null);
    };
    const scheduleInspect = () => queueMicrotask(inspect);
    const release = (event: globalThis.PointerEvent) => {
      if (pointer.current !== event.pointerId) return;
      pointer.current = null;
      setPointerHeld(false);
      if (event.pointerType === 'touch' || event.type === 'pointercancel') setPointerEngaged(false);
    };
    const attrs = new MutationObserver(inspect);
    attrs.observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-expanded'] });
    owner.addEventListener('focusin', scheduleInspect);
    owner.addEventListener('focusout', scheduleInspect);
    owner.addEventListener('pointerup', release, true);
    owner.addEventListener('pointercancel', release, true);
    inspect();
    return () => {
      subscribed = false;
      attrs.disconnect();
      owner.removeEventListener('focusin', scheduleInspect);
      owner.removeEventListener('focusout', scheduleInspect);
      owner.removeEventListener('pointerup', release, true);
      owner.removeEventListener('pointercancel', release, true);
    };
  }, [enabled, stage]);

  const start = (event: PointerEvent<HTMLDivElement>) => {
    if (!enabled || !(event.target instanceof Element) || !event.target.closest('button, textarea, [role="option"]')) return;
    pointer.current = event.pointerId;
    setPointerEngaged(true);
    setPointerHeld(true);
  };

  return {
    active: focusOrPopup || pointerEngaged || pointerHeld,
    start,
    leave: () => setPointerEngaged(false),
  };
};

export const LiveReplayPreview = ({ id, step, running, interactive }: { id: LiveReplayPilotId; step: number; running: boolean; interactive: boolean }) => {
  const { t, locale } = useLocale();
  const [manual, setManual] = useState<string>();
  const changed = step === 1 || step === 2;

  useEffect(() => {
    if (running) setManual(undefined);
  }, [running, step]);

  if (id === 'textarea') {
    return <label className="gallery-sample-stack">{t('Release notes')}
      <Textarea rows={3} value={manual ?? (changed ? t('Project saved') : '')}
        onChange={event => setManual(event.target.value)} placeholder={t('Describe what changed')} />
    </label>;
  }
  if (id === 'select') {
    return <div className="gallery-sample-stack"><span>{t('Environment')}</span>
      <Select aria-label={t('Environment')} value={manual ?? (changed ? 'production' : 'staging')}
        onValueChange={setManual} options={[
          { value: 'staging', label: t('Staging') },
          { value: 'preview', label: t('Preview'), disabled: true },
          { value: 'production', label: t('Production') },
        ]} />
    </div>;
  }
  return <DateCalendar locale={locale} labels={pickerLabels(t)} announcePeriod={interactive}
    value={manual ?? `${changed ? 2027 : 2026}-11-${step === 2 ? '25' : '17'}`}
    onValueChange={setManual} minDate="2025-10-15" maxDate="2027-12-20" />;
};
