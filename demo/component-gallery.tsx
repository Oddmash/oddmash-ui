import { useMemo, type ReactNode } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  DatePicker,
  DateRangePicker,
  DateSelect,
  EmptyState,
  Input,
  Progress,
  Prose,
  ScrollHeader,
  SiteHeaderInner,
  Skeleton,
  Spinner,
  Switch,
  TableOfContents,
  Toast,
} from '@oddmash/ui';
import { componentIds, pages, type ComponentId } from './content';
import { Example } from './examples';
import { getComponentPreviews, pickerLabels } from './component-previews';
import { useLocale } from './locale';
import './component-gallery.scss';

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

export const componentSearchKeywords = (id: string, t: (value: string) => string) =>
  (keywords[id as ComponentId] ?? []).flatMap((word) => [word, t(word)]);

const normalize = (value: string) =>
  value.normalize('NFKC').toLowerCase().replace(/[\s_-]+/g, '');

const GallerySample = ({ id, children }: { id: ComponentId; children?: ReactNode }) => {
  const { t, locale } = useLocale();
  switch (id) {
    case 'button':
      return <Button>{t('Create project')}</Button>;
    case 'input':
      return (
        <label className="gallery-sample-stack">
          {t('Project name')}
          <Input placeholder={t('Your next idea')} />
        </label>
      );
    case 'card':
      return (
        <Card className="gallery-sample-card">
          <strong>Interaction Inspector</strong>
          <Badge>{t('Active')}</Badge>
        </Card>
      );
    case 'badge':
      return <Badge tone="accent">{t('Active')}</Badge>;
    case 'switch':
      return (
        <div className="gallery-sample-switch">
          <Switch aria-label={t('Switch')} />
          <Switch aria-label={t('Switch')} defaultChecked />
        </div>
      );
    case 'dialog':
      return (
        <Card className="gallery-sample-card gallery-sample-stack">
          <strong>{t('Project settings')}</strong>
          <Button>{t('Done')}</Button>
        </Card>
      );
    case 'tooltip':
      return (
        <div className="gallery-sample-stack">
          <span className="om-tooltip">{t('Open the original reference')}</span>
          <Button variant="secondary">{t('Reference')}</Button>
        </div>
      );
    case 'date-select':
      return (
        <DateSelect
          label={t('Date and time')}
          labels={pickerLabels(t, true)}
          minYear={2025}
          maxYear={2027}
          defaultValue="2026-11-25T14:30:42"
          required
        />
      );
    case 'date-picker':
      return (
        <DatePicker
          label={t('Date')}
          labels={pickerLabels(t)}
          locale={locale}
          minYear={2025}
          maxYear={2027}
          defaultValue="2026-11-25"
          required
        />
      );
    case 'date-range-picker':
      return (
        <DateRangePicker
          label={t('Date range')}
          startLabel={t('Start date')}
          endLabel={t('End date')}
          labels={pickerLabels(t)}
          locale={locale}
          minYear={2025}
          maxYear={2027}
          defaultValue={{ start: '2026-11-01', end: '2026-11-25' }}
          showCalendar={false}
          required
        />
      );
    case 'scroll-header':
      return (
        <div className="gallery-sample-stack">
          <ScrollHeader locked>
            <SiteHeaderInner><strong>Oddmash</strong></SiteHeaderInner>
          </ScrollHeader>
          <span>{t('Usage guide')}</span>
        </div>
      );
    case 'empty-state':
      return (
        <EmptyState>
          <strong>{t('No events captured')}</strong>
          <Button variant="secondary">{t('Open Interaction Lab')}</Button>
        </EmptyState>
      );
    case 'prose':
      return (
        <Prose>
          <h3>{t('Usage guide')}</h3>
          <p>{t('Learn how to use the library.')}</p>
        </Prose>
      );
    case 'table-of-contents':
      return (
        <TableOfContents
          label={t('On this page')}
          mobileLabel={t('Browse sections')}
          headings={[
            { id: 'gallery-setup', label: t('Installation'), level: 2 },
            { id: 'gallery-usage', label: t('Usage guide'), level: 3 },
          ]}
        />
      );
    case 'alert':
      return <Alert>{t('Project updated')}</Alert>;
    case 'toast':
    case 'toast-provider':
      return <Toast open title={t('Project saved')} tone="success" onDismiss={() => {}} dismissLabel={t('Dismiss notification')} />;
    case 'progress':
      return <div className="gallery-sample-stack"><Progress value={65} max={100} />65%</div>;
    case 'spinner':
      return <Spinner />;
    case 'skeleton':
      return (
        <div className="gallery-sample-stack">
          <Skeleton style={{ width: '65%' }} />
          <Skeleton />
        </div>
      );
    default:
      return children ?? <Example id={id} />;
  }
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
  const visible = components.filter(({ id, title, description, category }) =>
    (filters.category === 'all' || filters.category === category) &&
    [id, title, t(title), description, t(description), ...componentSearchKeywords(id, t)]
      .some((term) => normalize(term).includes(query)),
  );

  return (
    <>
      <header className="gallery-heading">
        <h1 id="page-title" tabIndex={-1}>Oddmash UI</h1>
        <p>{t('React components and design tokens for Oddmash developer tools.')}</p>
      </header>
      <div className="gallery-tools">
        <Input
          type="search"
          aria-label={t('Search components')}
          placeholder={t('Search components')}
          value={filters.query}
          onChange={(event) => onFilters({ ...filters, query: event.target.value })}
        />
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
      <ul className="gallery-grid" role="list" aria-label={t('Components')}>
        {visible.map(({ id, title, description }) => (
          <li key={id}>
            <div className="gallery-sample" data-preview={id} inert aria-hidden="true">
              <GallerySample id={id}>
                {previews[id as keyof typeof previews]}
              </GallerySample>
            </div>
            <div className="gallery-caption">
              <a className="gallery-link" href={`#/${id}`}>
                {t(title)} <span aria-hidden="true">→</span>
              </a>
              <p>{t(description)}</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
};
