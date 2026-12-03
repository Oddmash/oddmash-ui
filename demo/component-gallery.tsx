import { useEffect, useMemo, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { Button, Input, Select } from '@oddmash/ui';
import { componentIds, pages, type ComponentId } from './content';
import { getComponentPreviews } from './component-previews';
import { GalleryPlayback, hasStaticReplay } from './gallery-playback';
import { GalleryLiveExample } from './gallery-live-examples';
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

const GalleryStage = ({
  id,
  paused,
  inView,
  documentVisible,
  touched,
  caption,
  children,
}: {
  id: ComponentProps<typeof GalleryPlayback>['id'];
  paused: boolean;
  inView: boolean;
  documentVisible: boolean;
  touched: boolean;
  caption: ReactNode;
  children: ReactNode;
}) => {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const mode = hovered || focused || touched ? 'interactive' : paused ? 'paused' : 'loop';
  const playing = mode === 'loop' && inView && documentVisible;
  const showingReplay = playing || (mode === 'paused' && inView && documentVisible && hasStaticReplay(id));
  return (
    <li
      data-gallery-shape={galleryShapes[id]}
      onPointerEnter={(event) => { if (event.pointerType !== 'touch') setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <div className="gallery-sample" data-preview={id} data-mode={mode} data-in-view={inView || undefined}
        data-replaying={showingReplay || undefined} data-om-motion={foldSamples.has(id) ? 'fold' : undefined}>
        <div className="gallery-sample-content" data-gallery-stage>{children}</div>
        <div className="gallery-playback" aria-hidden="true" ref={makeReplayInert}>
          {showingReplay && <GalleryPlayback id={id} running={playing} />}
        </div>
      </div>
      {caption}
    </li>
  );
};

export const ComponentGallery = ({
  filters,
  onFilters,
  paused,
  onPause,
}: {
  filters: GalleryFilters;
  onFilters: (filters: GalleryFilters) => void;
  paused: boolean;
  onPause: () => void;
}) => {
  const { t, locale } = useLocale();
  const query = normalize(filters.query);
  const previews = useMemo(() => getComponentPreviews(t, locale), [t, locale]);
  const grid = useRef<HTMLUListElement>(null);
  const [touchTarget, setTouchTarget] = useState('');
  const [inView, setInView] = useState<ReadonlySet<string>>(() => new Set());
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => reducedMotion().matches);
  const [documentVisible, setDocumentVisible] = useState(() => !document.hidden);
  const motionLabel = t(prefersReducedMotion ? 'Previews paused' : paused ? 'Resume previews' : 'Pause previews');

  useEffect(() => {
    const media = reducedMotion();
    const synchronizeMotion = () => setPrefersReducedMotion(media.matches);
    const synchronizeVisibility = () => {
      setDocumentVisible(!document.hidden);
      if (document.hidden) setTouchTarget('');
    };
    const rememberTouch = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') return;
      const stage = (event.target as Element).closest<HTMLElement>('[data-preview]');
      setTouchTarget(stage?.dataset.preview ?? '');
    };
    media.addEventListener('change', synchronizeMotion);
    document.addEventListener('visibilitychange', synchronizeVisibility);
    document.addEventListener('pointerdown', rememberTouch, true);
    return () => {
      media.removeEventListener('change', synchronizeMotion);
      document.removeEventListener('visibilitychange', synchronizeVisibility);
      document.removeEventListener('pointerdown', rememberTouch, true);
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
        <p>{t('Watch components change state, then try them in the cards. Open a component guide for its props and usage.')}</p>
      </header>
      <div className="gallery-tools">
        <Input
          type="search"
          aria-label={t('Search components')}
          placeholder={t('Search components')}
          value={filters.query}
          onChange={(event) => onFilters({ ...filters, query: event.target.value })}
        />
        <Button className="gallery-motion-toggle" variant="secondary" onClick={onPause} disabled={prefersReducedMotion} aria-label={motionLabel} title={motionLabel}>
          <span className="gallery-motion-icon" aria-hidden="true">{paused ? '▶' : 'Ⅱ'}</span>
          <span className="gallery-motion-label">{motionLabel}</span>
        </Button>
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
              inView={inView.has(item.id)}
              documentVisible={documentVisible}
              touched={touchTarget === item.id}
              paused={paused || prefersReducedMotion || !documentVisible}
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
