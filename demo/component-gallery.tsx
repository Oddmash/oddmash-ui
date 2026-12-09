import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Button, IconButton, Select } from '@oddmash/ui';
import { componentIds, pages, type ComponentId } from './content';
import { getComponentPreviews } from './component-previews';
import { PassiveReplayPreview, usesPassiveReplay, useGalleryReplayStep, type PreviewId } from './gallery-playback';
import { GalleryLiveExample } from './gallery-live-examples';
import { LiveReplayPreview, useLiveReplayInteraction, usesLiveReplay } from './gallery-live-replay';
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
export type GalleryFilters = { category: Category };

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
const motionCueSamples = new Set<PreviewId>(['tooltip', 'skeleton']);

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

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)');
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
  id, label, paused, reduced, onToggle, inView, documentVisible, caption, children,
}: {
  id: PreviewId;
  label: string;
  paused: boolean;
  reduced: boolean;
  onToggle: () => void;
  inView: boolean;
  documentVisible: boolean;
  caption: ReactNode;
  children: (playing: boolean) => ReactNode;
}) => {
  const { t } = useLocale();
  const [edited, setEdited] = useState(false);
  const [resetVersion, setResetVersion] = useState(0);
  const liveStage = useRef<HTMLDivElement>(null);
  const liveReplay = usesLiveReplay(id);
  const passiveReplay = usesPassiveReplay(id);
  const cue = motionCueSamples.has(id);
  const hasPlayback = liveReplay || passiveReplay || cue;
  const liveInteraction = useLiveReplayInteraction(liveStage, liveReplay || id === 'tooltip');
  const stopped = paused || edited;
  const mode = !hasPlayback ? 'static' :
    liveInteraction.active ? 'interactive' : stopped || reduced ? 'paused' : 'loop';
  const running = mode === 'loop' && inView && documentVisible;
  const step = useGalleryReplayStep(running && (liveReplay || passiveReplay));
  const motionLabel = t(reduced ? '{component} preview paused by reduced motion' : stopped ? 'Resume {component} preview' : 'Pause {component} preview')
    .replace('{component}', label);
  const toggle = () => {
    if (stopped) {
      if (edited) {
        setEdited(false);
        setResetVersion(version => version + 1);
      }
      if (paused) onToggle();
    } else {
      onToggle();
    }
  };

  return (
    <li data-gallery-shape={galleryShapes[id]}>
      <div className="gallery-sample" data-preview={id} data-mode={mode} data-in-view={inView || undefined}
        data-live-step={liveReplay ? step : undefined}
        data-replay-step={passiveReplay ? step : undefined}
        onPointerLeave={liveInteraction.leave}
        data-om-motion={id === 'clipboard-button' ? 'fold' : undefined}>
        {hasPlayback && <IconButton className="gallery-motion-toggle" variant="ghost" size="sm"
          aria-label={motionLabel} title={motionLabel} disabled={reduced} onClick={toggle}>
          <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" focusable="false">
            {stopped || reduced ? <path d="M5 3v10l8-5z" /> : <path d="M4 3h3v10H4zm5 0h3v10H9z" />}
          </svg>
        </IconButton>}
        <div className="gallery-sample-content" data-gallery-stage ref={liveStage}
          onPointerDownCapture={liveInteraction.start}>
          {liveReplay ? (
            <LiveReplayPreview id={id} step={step} resetVersion={resetVersion}
              onEdit={() => setEdited(true)} interactive={liveInteraction.active} />
          ) : passiveReplay ? <PassiveReplayPreview id={id} step={step} /> : children(running)}
        </div>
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
  const previews = useMemo(() => getComponentPreviews(t, locale), [t, locale]);
  const grid = useRef<HTMLUListElement>(null);
  const [pausedPreviews, setPausedPreviews] = useState(readPausedPreviews);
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
    const synchronizeVisibility = () => setDocumentVisible(!document.hidden);
    media.addEventListener('change', synchronizeMotion);
    document.addEventListener('visibilitychange', synchronizeVisibility);
    return () => {
      media.removeEventListener('change', synchronizeMotion);
      document.removeEventListener('visibilitychange', synchronizeVisibility);
    };
  }, []);

  const visible = [
    ...components.filter((entry): entry is typeof entry & { id: Exclude<ComponentId, typeof dateGuideLabels[number][0]> } =>
      !dateGuideIds.has(entry.id),
    ).map(({ id, title, category }) => ({
        id, label: t(title), category, href: `#/${id}`, mobile: false as const,
      })),
    ...mobileGalleryItems.map(({ id, category }) => ({
      id, label: getMobileGalleryTitle(id, locale), category,
      href: getMobileGalleryHref(id, locale), mobile: true as const,
    })),
  ].filter(({ category }) => filters.category === 'all' || filters.category === category);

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
  }, [filters.category, locale]);

  return (
    <>
      <header className="gallery-heading">
        <h1 id="page-title" tabIndex={-1}>{t('Components')}</h1>
        <div className="gallery-reference"><a className="text-link" href={`./reference/${locale}/`}>{t('Component reference')}</a></div>
        <p>{t('Try components here or open a guide for usage and code.')}</p>
      </header>
      <div className="gallery-tools">
        <div className="gallery-compact-filter">
          <Select
            aria-label={t('Component categories')}
            value={filters.category}
            options={Object.entries(categories).map(([value, label]) => ({ value, label: t(label) }))}
            onValueChange={(category) => onFilters({ category: category as Category })}
          />
        </div>
        <div className="gallery-filters" role="group" aria-label={t('Component categories')}>
          {Object.entries(categories).map(([category, label]) => (
            <Button
              key={category}
              variant="ghost"
              aria-pressed={filters.category === category}
              onClick={() => onFilters({ category: category as Category })}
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
              {playing => item.mobile ? <GalleryMobileExample id={item.id} /> : (
                <GalleryLiveExample id={item.id} playing={playing}>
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
