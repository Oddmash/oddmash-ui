import { useEffect, useRef, useState, type PointerEvent, type RefObject } from 'react';
import { Checkbox, DateCalendar, Field, Input, Radio, Select, Slider, Switch, Textarea } from '@oddmash/ui';
import { pickerLabels } from './component-previews';
import { useLocale } from './locale';

const liveReplayIds = [
  'textarea', 'select', 'date-calendar', 'input', 'checkbox', 'radio', 'switch', 'field', 'slider',
] as const;

export type LiveReplayId = typeof liveReplayIds[number];

const liveReplayIdSet = new Set<string>(liveReplayIds);
export const usesLiveReplay = (id: string): id is LiveReplayId => liveReplayIdSet.has(id);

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
    if (!enabled || !(event.target instanceof Element)) return;
    const target = event.target.closest('button, input, textarea, [role="option"]') ??
      event.target.closest('label')?.control;
    if (!target || target.matches(':disabled, [aria-disabled="true"]')) return;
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

export const LiveReplayPreview = ({ id, step, running, interactive }: { id: LiveReplayId; step: number; running: boolean; interactive: boolean }) => {
  const { t, locale } = useLocale();
  const [manual, setManual] = useState<string>();
  const [manualField, setManualField] = useState<Partial<Record<'focus' | 'pointer', boolean>>>({});
  const previousStep = useRef(step);
  const changed = step === 1 || step === 2;

  useEffect(() => {
    const advanced = previousStep.current !== step;
    previousStep.current = step;
    // A touch can release pointer ownership before its native click commits.
    if (running && advanced) {
      setManual(undefined);
      setManualField(current => Object.keys(current).length ? {} : current);
    }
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
  if (id === 'input') {
    return <label className="gallery-sample-stack">{t('Project name')}
      <Input value={manual ?? ['', 'Odd', 'Oddmash', 'Oddmash'][step]}
        onChange={event => setManual(event.target.value)} placeholder={t('Your next idea')} />
    </label>;
  }
  if (id === 'checkbox' || id === 'switch') {
    const Control = id === 'checkbox' ? Checkbox : Switch;
    return <label className="example-choice">
      <Control checked={manual === undefined ? changed : manual === 'checked'}
        onChange={event => setManual(event.target.checked ? 'checked' : 'unchecked')} />
      <span>{t(id === 'checkbox' ? 'Capture keyboard events' : 'Capture interactions')}</span>
    </label>;
  }
  if (id === 'radio') {
    const selected = manual ?? (changed ? 'oldest' : 'newest');
    return <Field legend={t('Event order')}><div className="example-primitives">
      {(['newest', 'oldest'] as const).map(value =>
        <label key={value} className="example-choice">
          <Radio name="gallery-event-order" value={value} checked={selected === value} onChange={() => setManual(value)} />
          <span>{t(value === 'newest' ? 'Newest first' : 'Oldest first')}</span>
        </label>,
      )}
    </div></Field>;
  }
  if (id === 'field') {
    return <Field legend={t('Events to capture')}><div className="example-primitives">
      {(['focus', 'pointer'] as const).map(value =>
        <label key={value} className="example-choice">
          <Checkbox name="gallery-events" value={value}
            checked={manualField[value] ?? (value === 'focus' || changed)}
            onChange={event => {
              const checked = event.target.checked;
              setManualField(current => ({ ...current, [value]: checked }));
            }} />
          <span>{t(value === 'focus' ? 'Focus' : 'Pointer')}</span>
        </label>,
      )}
    </div></Field>;
  }
  if (id === 'slider') {
    return <label className="gallery-sample-stack">{t('Width')}
      <Slider min={100} max={600} value={manual ?? [220, 380, 520, 320][step]}
        onChange={event => setManual(event.target.value)} />
    </label>;
  }
  return <DateCalendar locale={locale} labels={pickerLabels(t)} announcePeriod={interactive}
    value={manual ?? `${changed ? 2027 : 2026}-11-${step === 2 ? '25' : '17'}`}
    onValueChange={setManual} minDate="2025-10-15" maxDate="2027-12-20" />;
};
