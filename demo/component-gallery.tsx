import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Button, IconButton, Input, Select } from '@oddmash/ui';
import { componentIds, pages, type ComponentId } from './content';
import { getComponentPreviews } from './component-previews';
import { GalleryPlayback, hasStaticReplay, useGalleryReplayStep, type PreviewId } from './gallery-playback';
import { GalleryLiveExample } from './gallery-live-examples';
import { isLiveReplayPilot, LiveReplayPreview, useLiveReplayInteraction } from './gallery-live-replay';
import {
  GalleryMobileExample,
  getMobileGalleryHref,
  getMobileGalleryTitle,
  mobileGalleryItems,
} from './gallery-mobile-examples';
import { useLocale } from './locale';
import './component-gallery.scss';
import './gallery-tiles.scss';

const categories = {
  all: 'All',
  forms: 'Inputs',
  feedback: 'Feedback',
  navigation: 'Navigation',
  overlays: 'Overlays',
  data: 'Data display',
  docs: 'Documentation UI',
} as const;

type Category = keyof typeof categories;
export type GalleryFilters = { query: string; category: Category };

const groupCategories = new Map<string, Category>([
  ['Forms', 'forms'], ['Feedback', 'feedback'], ['Navigation', 'navigation'],
  ['Data display', 'data'], ['Documentation', 'docs'],
]);

const coreCategories: Partial<Record<ComponentId, Category>> = {
  button: 'forms', input: 'forms', card: 'data', badge: 'data',
  tabs: 'navigation', dialog: 'overlays', tooltip: 'overlays',
};

const galleryShapes: Record<string, 'wide' | 'tall'> = {
  'toggle-group': 'wide',
  'date-calendar': 'wide',
  'bottom-navigation': 'wide',
  table: 'wide',
};
const foldSamples = new Set(['switch', 'clipboard-button']);

const keywords: Partial<Record<ComponentId, string[]>> = {
  'date-calendar': ['Calendar'],
  'date-picker': ['Calendar', 'Date and time'],
  'date-range-picker': ['Calendar', 'Date interval', 'Date range', 'Start date', 'End date'],
  'date-select': ['Date and time'],
  'command-palette': ['Search commands'],
  switch: ['Toggle'],
};

const components = pages
  .filter((entry): entry is (typeof pages)[number] & { id: ComponentId } =>
    componentIds.includes(entry.id as ComponentId),
  )
  .map((entry) => ({
    ...entry,
    category: coreCategories[entry.id] ?? groupCategories.get(entry.group) ?? 'all',
  }));

const dateGuideLabels = [['date-picker', 'Date'], ['date-range-picker', 'Date range'], ['date-select', 'Date and time']] as const;
const dateGuides = dateGuideLabels.flatMap(([id, label]) => {
  const entry = components.find(component => component.id === id);
  return entry ? [{ ...entry, label }] : [];
});
const dateGuideIds = new Set(dateGuides.map(({ id }) => id));

export const componentSearchKeywords = (id: string, t: (value: string) => string) =>
  (keywords[id as ComponentId] ?? []).flatMap((word) => [word, t(word)]);

const normalize = (value: string) =>
  value.normalize('NFKC').toLowerCase().replace(/[\s_-]+/g, '');

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)');
const makeReplayInert = (element: HTMLDivElement | null) => {
  if (element) element.inert = true;
};

const pauseStorageKey = 'om-docs-paused-gallery-previews';

const readPausedPreviews = (): ReadonlySet<string> => {
  try {
    const stored = sessionStorage.getItem(pauseStorageKey);
    if (stored === null && sessionStorage.getItem('om-docs-previews-paused') === 'true') {
      return new Set([
        ...components.filter(({ id }) => !dateGuideIds.has(id)).map(({ id }) => id),
        ...mobileGalleryItems.map(({ id }) => id),
      ]);
    }
    const saved: unknown = JSON.parse(stored ?? '[]');
    if (Array.isArray(saved)) return new Set(saved.filter((value): value is string => typeof value === 'string'));
  } catch {}
  return new Set();
};

const GalleryStage = ({
  id,
  label,
  paused,
  reduced,
  onToggle,
  inView,
  documentVisible,
  interacting,
  caption,
  children,
}: {
  id: PreviewId;
  label: string;
  paused: boolean;
  reduced: boolean;
  onToggle: () => void;
  inView: boolean;
  documentVisible: boolean;
  interacting: boolean;
  caption: ReactNode;
  children: ReactNode;
}) => {
  const { t } = useLocale();
  const [focused, setFocused] = useState(false);
  const liveStage = useRef<HTMLDivElement>(null);
  const pilot = isLiveReplayPilot(id);
  const liveInteraction = useLiveReplayInteraction(liveStage, pilot);
  const userEngaged = pilot ? liveInteraction.active : focused || interacting;
  const mode = userEngaged ? 'interactive' : paused || reduced ? 'paused' : 'loop';
  const showingReplay = !pilot && mode !== 'interactive' && inView && documentVisible && (!reduced || hasStaticReplay(id));
  const running = mode === 'loop' && (pilot ? inView && documentVisible : showingReplay);
  const step = useGalleryReplayStep(running);
  const motionLabel = t(reduced ? '{component} preview paused by reduced motion' : paused ? 'Resume {component} preview' : 'Pause {component} preview')
    .replace('{component}', label);

  return (
    <li data-gallery-shape={galleryShapes[id]}>
      <div className="gallery-sample" data-preview={id} data-mode={mode} data-in-view={inView || undefined}
        data-live-step={pilot ? step : undefined}
        onPointerLeave={pilot ? liveInteraction.leave : undefined}
        data-replaying={showingReplay || undefined} data-om-motion={foldSamples.has(id) ? 'fold' : undefined}>
        <IconButton className="gallery-motion-toggle" variant="secondary" size="sm"
          aria-label={motionLabel} title={motionLabel} disabled={reduced} onClick={onToggle}>
          <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" focusable="false">
            {paused || reduced ? <path d="M5 3v10l8-5z" /> : <path d="M4 3h3v10H4zm5 0h3v10H9z" />}
          </svg>
        </IconButton>
        <div
          className="gallery-sample-content"
          data-gallery-stage
          ref={liveStage}
          tabIndex={-1}
          onPointerDownCapture={pilot ? liveInteraction.start : undefined}
          onFocus={pilot ? undefined : () => setFocused(true)}
          onBlur={pilot ? undefined : (event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
          }}
        >{pilot ? <LiveReplayPreview id={id} step={step} running={running} /> : children}</div>
        {!pilot && <>
          <div className="gallery-playback" aria-hidden="true" ref={makeReplayInert}>
            {showingReplay && <GalleryPlayback id={id} running={running} step={reduced ? 2 : step} />}
          </div>
          <Button
            className="gallery-live-toggle"
            variant="ghost"
            aria-label={`${t('Try it')} — ${label}`}
            onClick={() => liveStage.current?.focus({ preventScroll: true })}
          >
            <span>{t('Try it')}</span>
          </Button>
        </>}
      </div>
      {caption}
    </li>
  );
};

export const ComponentGallery = ({
  filters,
  onFilters,
}: {
  filters: GalleryFilters;
  onFilters: (filters: GalleryFilters) => void;
}) => {
  const { t, locale } = useLocale();
  const query = normalize(filters.query);
  const previews = useMemo(() => getComponentPreviews(t, locale), [t, locale]);
  const grid = useRef<HTMLUListElement>(null);
  const [pausedPreviews, setPausedPreviews] = useState(readPausedPreviews);
  const [interactionTarget, setInteractionTarget] = useState('');
  const [inView, setInView] = useState<ReadonlySet<string>>(() => new Set());
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => reducedMotion().matches);
  const [documentVisible, setDocumentVisible] = useState(() => !document.hidden);

  const togglePreview = (id: string) => {
    const next = new Set(pausedPreviews);
    if (!next.delete(id)) next.add(id);
    setPausedPreviews(next);
    try {
      sessionStorage.setItem(pauseStorageKey, JSON.stringify([...next]));
    } catch {}
  };

  useEffect(() => {
    const media = reducedMotion();
    const synchronizeMotion = () => setPrefersReducedMotion(media.matches);
    const synchronizeVisibility = () => {
      setDocumentVisible(!document.hidden);
      if (document.hidden) setInteractionTarget('');
    };
    const rememberInteraction = (event: Event) => {
      const target = event.target;
      const stage = target instanceof Element ? target.closest('[data-gallery-stage]') : null;
      setInteractionTarget(stage?.closest<HTMLElement>('[data-preview]')?.dataset.preview ?? '');
    };
    media.addEventListener('change', synchronizeMotion);
    document.addEventListener('visibilitychange', synchronizeVisibility);
    document.addEventListener('pointerdown', rememberInteraction, true);
    document.addEventListener('focusin', rememberInteraction, true);
    return () => {
      media.removeEventListener('change', synchronizeMotion);
      document.removeEventListener('visibilitychange', synchronizeVisibility);
      document.removeEventListener('pointerdown', rememberInteraction, true);
      document.removeEventListener('focusin', rememberInteraction, true);
    };
  }, []);

  const visible = [
    ...components.filter((entry): entry is typeof entry & { id: Exclude<ComponentId, typeof dateGuideLabels[number][0]> } =>
      !dateGuideIds.has(entry.id),
    ).map(({ id, title, description, category }) => ({
      id, title, label: t(title), description, category, href: `#/${id}`, mobile: false as const,
    })),
    ...mobileGalleryItems.map(({ id, title, description, category }) => ({
      id, title, label: getMobileGalleryTitle(id, locale), description, category,
      href: getMobileGalleryHref(id, locale), mobile: true as const,
    })),
  ].filter(({ id, title, label, description, category, mobile }) =>
    (filters.category === 'all' || filters.category === category) &&
    [
      id, title, label, description, t(description),
      ...(mobile ? ['Mobile interactions', t('Mobile interactions')] : componentSearchKeywords(id, t)),
      ...(id === 'date-calendar' ? dateGuides.flatMap(guide =>
        [guide.id, guide.title, t(guide.title), guide.label, t(guide.label), guide.description, t(guide.description), ...componentSearchKeywords(guide.id, t)],
      ) : []),
    ]
      .some((term) => normalize(term).includes(query)),
  );

  useEffect(() => {
    const stages = grid.current?.querySelectorAll<HTMLElement>('.gallery-sample');
    if (!stages || typeof IntersectionObserver !== 'function') return;
    const observer = new IntersectionObserver((entries) => {
      setInView(current => {
        const next = new Set(current);
        for (const { target, isIntersecting } of entries) {
          const id = (target as HTMLElement).dataset.preview;
          if (!id) continue;
          if (isIntersecting) next.add(id);
          else next.delete(id);
        }
        return next;
      });
    });
    stages.forEach((stage) => observer.observe(stage));
    return () => observer.disconnect();
  }, [query, filters.category, locale]);

  return (
    <>
      <header className="gallery-heading">
        <h1 id="page-title" tabIndex={-1}>{t('Components')}</h1>
        <p>{t('Pause or resume each preview in its top-right corner. Try the controls in each card, or open its guide for props and usage.')}</p>
      </header>
      <div className="gallery-tools">
        <Input
          type="search"
          aria-label={t('Search components')}
          placeholder={t('Search components')}
          value={filters.query}
          onChange={(event) => onFilters({ ...filters, query: event.target.value })}
        />
        <div className="gallery-compact-filter">
          <Select
            aria-label={t('Component categories')}
            value={filters.category}
            options={Object.entries(categories).map(([value, label]) => ({ value, label: t(label) }))}
            onValueChange={(category) => onFilters({ ...filters, category: category as Category })}
          />
        </div>
        <div className="gallery-filters" role="group" aria-label={t('Component categories')}>
          {Object.entries(categories).map(([category, label]) => (
            <Button
              key={category}
              variant="ghost"
              aria-pressed={filters.category === category}
              onClick={() => onFilters({ ...filters, category: category as Category })}
            >
              {t(label)}
            </Button>
          ))}
        </div>
      </div>
      <p className="gallery-status" role="status">
        {visible.length
          ? t('{count} components').replace('{count}', String(visible.length))
          : t('No matching components.')}
      </p>
      <div className="gallery-tile-container">
        <ul ref={grid} className="gallery-grid gallery-tiles" role="list" aria-label={t('Components')}>
          {visible.map((item) => (
            <GalleryStage
              key={item.id}
              id={item.id}
              label={item.label}
              inView={inView.has(item.id)}
              documentVisible={documentVisible}
              interacting={interactionTarget === item.id}
              reduced={prefersReducedMotion}
              paused={pausedPreviews.has(item.id)}
              onToggle={() => togglePreview(item.id)}
              caption={
                <div className="gallery-caption">
                  <h2>
                    <a className="gallery-link" href={item.href}>
                      {item.label} <span aria-hidden="true">→</span>
                    </a>
                  </h2>
                  {item.id === 'date-calendar' && (
                    <ul className="gallery-date-guides">
                      {dateGuides.map(({ id, label }) => (
                        <li key={id}><a className="gallery-link" href={`#/${id}`}>{t(label)}</a></li>
                      ))}
                    </ul>
                  )}
                </div>
              }
            >
              {item.mobile ? <GalleryMobileExample id={item.id} /> : (
                <GalleryLiveExample id={item.id}>
                  {previews[item.id as keyof typeof previews]}
                </GalleryLiveExample>
              )}
            </GalleryStage>
          ))}
        </ul>
      </div>
    </>
  );
};
