import { useEffect, useState, type ReactNode } from 'react';
import {
  Accordion, Avatar, Badge, BottomNavigation, Breadcrumbs, Button, ButtonLink, Card, Checkbox, CodeBlock, CodeBlockContent,
  DateCalendar, EmptyState, Field, InlineLoading, Input, LinkCard, LocalePicker, Pagination, SummaryList,
  Progress, Prose, Radio, ScrollHeader, Select, Separator, Skeleton, Slider, Spinner, Switch,
  Table, TableOfContents, Tabs, TabsContent, TabsList, TabsTrigger, Textarea,
  Toast, ToastViewport, ToggleGroup, ToggleGroupItem,
} from '@oddmash/ui';
import { pickerLabels } from './component-previews';
import { DocsNavigationStage } from './docs-navigation-previews';
import type { ComponentId } from './content';
import type { MobileGalleryId } from './gallery-mobile-examples';
import { useLocale } from './locale';
import previewTokens from './preview-tokens.json';
import './gallery-playback.scss';

type PreviewId = Exclude<ComponentId, 'date-picker' | 'date-range-picker' | 'date-select'> | MobileGalleryId;
type Translate = (text: string) => string;
const overlayTitles = {
  dialog: 'Project settings',
  alert: 'Recording stopped',
  'command-palette': 'Commands',
  'bottom-sheet': 'Filters',
  'adaptive-dialog': 'Edit profile',
  'action-sheet': 'Choose action',
} as const;
type OverlayId = keyof typeof overlayTitles;
const ignoreReplayAction = () => {};

export const hasStaticReplay = (id: PreviewId) =>
  Object.hasOwn(overlayTitles, id) || id === 'toast' || id === 'toast-provider';

const OverlayPlayback = ({ id, step, t }: { id: OverlayId; step: number; t: Translate }) => {
  const open = step < 3;
  const sheet = id === 'bottom-sheet' || id === 'action-sheet';
  const trigger = {
    dialog: 'Edit project', alert: 'Show alert', 'command-palette': 'Commands',
    'bottom-sheet': 'Open filters', 'adaptive-dialog': 'Edit profile', 'action-sheet': 'Choose action',
  }[id];
  return (
    <div className="gallery-replay-overlay" data-open={open} data-placement={sheet ? 'bottom' : 'center'}>
      <Button variant="secondary">{t(trigger)}</Button>
      <div className="gallery-replay-backdrop" />
      <Card className="gallery-replay-dialog">
        <strong>{t(overlayTitles[id])}</strong>
        {id === 'command-palette' ? (
          <><Input value={step === 0 ? '' : t('Save project')} placeholder={t('Search commands')} readOnly />
          <Badge>{t(step === 0 ? 'Usage guide' : 'Save project')}</Badge></>
        ) : id === 'alert' ? (
          <Button size="sm" variant={step === 2 ? 'primary' : 'secondary'}>{t('OK')}</Button>
        ) : id === 'action-sheet' ? (
          <><Button size="sm" variant={step === 1 ? 'primary' : 'ghost'}>{t('Save project')}</Button>
          <Button size="sm" variant="ghost">{t('Cancel')}</Button></>
        ) : (
          <><Input aria-label={t(id === 'bottom-sheet' ? 'Search' : 'Project name')} value={step === 0 ? 'Oddmash' : 'Interaction Inspector'} readOnly />
          <Button size="sm" variant={step === 2 ? 'primary' : 'secondary'}>{t(id === 'bottom-sheet' ? 'Apply filters' : 'Done')}</Button></>
        )}
      </Card>
    </div>
  );
};

const ToastPlayback = ({ step, managed, t }: { step: number; managed: boolean; t: Translate }) => (
  <ToastViewport className="gallery-replay-toast" data-expanded={managed && step === 2}>
    <Toast open={step < 3} tone="success" title={t('Project saved')} onDismiss={ignoreReplayAction} />
    <Toast open={step === 1 || step === 2} tone="info" title={t('Export ready')} onDismiss={ignoreReplayAction} />
    {managed && <Toast open={step > 1} tone="warning" title={t('Connection interrupted')} onDismiss={ignoreReplayAction} />}
    {!managed && <Toast open={step === 3} tone="neutral" title={t('Project updated')} onDismiss={ignoreReplayAction} />}
  </ToastViewport>
);

const ProjectLink = ({ children, active = false }: { children: ReactNode; active?: boolean }) =>
  <a href="#/overview" aria-current={active ? 'page' : undefined}>{children}</a>;

const PreviewState = ({ id, step }: { id: PreviewId; step: number }) => {
  const { t, locale } = useLocale();
  const changed = step === 1 || step === 2;
  const value = changed ? 'settings' : 'activity';
  const label = t(changed ? 'Settings' : 'Activity');
  const tone = changed ? 'success' : 'neutral';
  const progress = [12, 42, 76, 100][step];
  const year = changed ? 2027 : 2026;
  const navigation = [
    { id: 'activity', label: t('Activity'), href: '#activity' },
    { id: 'settings', label: t('Settings'), href: '#settings' },
  ];

  switch (id) {
    case 'dialog':
    case 'alert':
    case 'command-palette':
    case 'bottom-sheet':
    case 'adaptive-dialog':
    case 'action-sheet':
      return <OverlayPlayback id={id} step={step} t={t} />;
    case 'toast':
    case 'toast-provider':
      return <ToastPlayback step={step} managed={id === 'toast-provider'} t={t} />;
    case 'button':
      return <Button aria-busy={step === 1} variant={step === 3 ? 'secondary' : 'primary'}>
        {step === 1 && <Spinner />}{t(step === 2 ? 'Project created' : 'Create project')}
      </Button>;
    case 'input':
      return <label className="gallery-sample-stack">{t('Project name')}
        <Input value={step === 0 ? '' : step === 1 ? 'Odd' : 'Oddmash'} placeholder={t('Your next idea')} readOnly />
      </label>;
    case 'textarea':
      return <label className="gallery-sample-stack">{t('Release notes')}
        <Textarea value={changed ? t('Project saved') : ''} placeholder={t('Describe what changed')} rows={3} readOnly />
      </label>;
    case 'card':
      return <Card className="gallery-sample-card"><strong>Interaction Inspector</strong>
        <Badge tone={tone}>{t(changed ? 'Active' : 'Project updated')}</Badge></Card>;
    case 'badge':
      return <Badge tone={step === 1 ? 'warning' : tone}>{t(step === 1 ? 'Loading' : step === 2 ? 'Success' : 'Notice')}</Badge>;
    case 'switch':
      return <label className="example-choice"><Switch checked={changed} readOnly />{t('Capture interactions')}</label>;
    case 'checkbox':
      return <label className="example-choice"><Checkbox checked={changed} readOnly />{t('Capture keyboard events')}</label>;
    case 'field':
      return <Field legend={t('Events to capture')}><div className="gallery-replay-stack">
        <label className="example-choice"><Checkbox checked readOnly />{t('Focus')}</label>
        <label className="example-choice"><Checkbox checked={changed} readOnly />{t('Pointer')}</label>
      </div></Field>;
    case 'radio':
      return <Field legend={t('Event order')}><div className="gallery-replay-stack">
        <label className="example-choice"><Radio checked={!changed} readOnly />{t('Newest first')}</label>
        <label className="example-choice"><Radio checked={changed} readOnly />{t('Oldest first')}</label>
      </div></Field>;
    case 'slider':
      return <label className="gallery-sample-stack">{t('Width')}<Slider min={100} max={600} value={[220, 380, 520, 320][step]} readOnly /></label>;
    case 'progress':
      return <Progress className="gallery-playback-progress" max={100} value={progress} data-om-progress-motion />;
    case 'spinner':
      return changed ? <Badge tone="success">✓ {t('Project saved')}</Badge> : (
        <div className="example-choice"><Spinner />{t('Connecting to inspector')}</div>
      );
    case 'inline-loading':
      return <InlineLoading state={changed ? 'success' : 'loading'} label={t(changed ? 'Project saved' : 'Saving project')} />;
    case 'summary-list':
      return <SummaryList items={[
        { id: 'environment', label: t('Environment'), value: t(changed ? 'Production' : 'Staging') },
        { id: 'project', label: t('Project name'), value: 'Interaction Inspector' },
      ]} />;
    case 'skeleton':
      return changed ? <Card className="gallery-sample-card"><strong>Interaction Inspector</strong><Badge tone="success">{t('Active')}</Badge></Card> : (
        <div className="gallery-sample-stack"><Skeleton /><Skeleton style={{ width: '65%' }} /></div>
      );
    case 'tabs':
      return <Tabs value={value} className="gallery-compact-tabs"><TabsList indicatorMotion="slide">
        <TabsTrigger value="activity">{t('Activity')}</TabsTrigger><TabsTrigger value="settings">{t('Settings')}</TabsTrigger>
      </TabsList><TabsContent value="activity">{t('Project created')}</TabsContent>
        <TabsContent value="settings">{t('Project settings')}</TabsContent></Tabs>;
    case 'toggle-group':
      return <ToggleGroup type="single" value={changed ? 'list' : 'grid'}>
        <ToggleGroupItem value="grid">{t('Grid view')}</ToggleGroupItem><ToggleGroupItem value="list">{t('List view')}</ToggleGroupItem>
      </ToggleGroup>;
    case 'select':
      return <div className="gallery-sample-stack"><span>{t('Environment')}</span>
        <Select value={changed ? 'production' : 'staging'} options={[
          { value: 'staging', label: t('Staging') }, { value: 'production', label: t('Production') },
        ]} /></div>;
    case 'locale-picker':
      return <LocalePicker label={t('Language')} value={changed ? 'ko' : 'en'} options={[
        { value: 'en', label: 'English', lang: 'en', href: '#' }, { value: 'ko', label: '한국어', lang: 'ko', href: '#' },
      ]} />;
    case 'date-calendar':
      return <DateCalendar locale={locale} labels={pickerLabels(t)} value={`${year}-11-${step === 2 ? '25' : '17'}`}
        minDate="2025-10-15" maxDate="2027-12-20" />;
    case 'pagination':
      return <Pagination>{[1, 2, 3].map(page =>
        <button key={page} type="button" aria-current={page === step % 3 + 1 ? 'page' : undefined}>{page}</button>,
      )}</Pagination>;
    case 'docs-navigation':
      return <DocsNavigationStage t={t} current={changed ? 'api' : 'guide'} />;
    case 'table-of-contents':
      return <TableOfContents activeId={value} label={t('On this page')} headings={navigation.map(item => ({ ...item, level: 2 }))} />;
    case 'breadcrumbs':
      return <Breadcrumbs><li><ProjectLink>{t('Docs')}</ProjectLink></li><li><ProjectLink active>{label}</ProjectLink></li></Breadcrumbs>;
    case 'tooltip':
      return <div className="gallery-replay-tooltip" data-open={changed}>
        <Button variant="secondary">{t('Reference')}</Button><span className="om-tooltip">{t('Open the original reference')}</span>
      </div>;
    case 'clipboard-button':
      return <Button variant={changed ? 'secondary' : 'primary'}>{changed ? `✓ ${t('Copied')}` : t('Copy code')}</Button>;
    case 'code-block':
      return <CodeBlock><CodeBlockContent><code>{changed ? 'pnpm add @oddmash/ui' : 'npm install @oddmash/ui'}</code></CodeBlockContent></CodeBlock>;
    case 'accordion':
      return <Accordion open={changed} summary={t('Usage guide')}>{t('Learn how to use the library.')}</Accordion>;
    case 'empty-state':
      return changed ? <Card className="gallery-sample-card"><strong>{t('Recorded events')}</strong><Badge>1</Badge></Card> : (
        <EmptyState><strong>{t('No events captured')}</strong></EmptyState>
      );
    case 'avatar':
      return <div className="example-choice"><Avatar label={t(changed ? 'Design team' : 'Project')}>{changed ? 'DT' : 'OM'}</Avatar>
        <span>{t(changed ? 'Design team' : 'Project')}</span></div>;
    case 'separator':
      return <div className="gallery-replay-stack"><span>{t('Project')}</span><Separator />
        {changed && <><span>{t('Documentation')}</span><Separator /></>}<span>{t('Usage guide')}</span></div>;
    case 'table':
      return <Table><thead><tr><th>{t('Event')}</th><th>{t('Target')}</th></tr></thead>
        <tbody><tr><td>focusin</td><td>{t('Project name')}</td></tr>
          {changed && <tr><td>click</td><td>{t('Save project')}</td></tr>}</tbody></Table>;
    case 'link-controls':
      return <ButtonLink href="#/overview" variant={changed ? 'primary' : 'secondary'}>{label} ↗</ButtonLink>;
    case 'link-card':
      return <LinkCard href="#/overview" aria-current={changed ? 'page' : undefined}><strong>{label} ↗</strong>
        <p>{t(changed ? 'Project settings' : 'Project created')}</p></LinkCard>;
    case 'site-layout':
    case 'scroll-header':
      return <div className="gallery-replay-header" data-open={id === 'site-layout' || step !== 2}>
        <ScrollHeader locked={id === 'site-layout' || step === 3}><ProjectLink active={!changed}>{t('Docs')}</ProjectLink>
          <ProjectLink active={changed}>{label}</ProjectLink></ScrollHeader>
        <Prose><p>{t(changed ? 'Project settings' : 'Project created')}</p></Prose></div>;
    case 'prose':
      return <Prose><strong>{label}</strong><p>{t(changed ? 'Project settings' : 'Install the package.')}</p>
        {changed && <code>npm install @oddmash/ui</code>}</Prose>;
    case 'pull-to-refresh':
      return <div className="gallery-replay-stack">
        {step === 1 ? <Spinner /> : <Badge tone={step === 2 ? 'success' : 'neutral'}>{t(step === 2 ? 'Refreshed' : 'Pull to refresh')}</Badge>}
        <Card>{t('Project update')}</Card>
      </div>;
    case 'swipe-action':
      return <div className="gallery-replay-swipe" data-open={changed}>
        <Button size="sm" variant="secondary">{t('Archive')}</Button><Card>{t('Project update')}</Card></div>;
    case 'bottom-navigation':
      return <BottomNavigation label={t('Project views')} activeId={changed ? 'projects' : 'overview'}
        items={[{ id: 'overview', label: t('Overview'), href: '#overview' }, { id: 'projects', label: t('Projects'), href: '#projects' }]} />;
  }
};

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

export const GalleryPlayback = ({ id, running, step }: { id: PreviewId; running: boolean; step: number }) => (
  <div className="gallery-replay-frame" data-step={step} data-om-motion={running ? undefined : 'none'}>
    <PreviewState id={id} step={step} />
  </div>
);
