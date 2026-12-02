import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import {
  AlertDialog,
  Badge,
  Button,
  ButtonLink,
  Card,
  Avatar,
  CodeBlock,
  CodeBlockContent,
  CommandPalette,
  DatePicker,
  DateRangePicker,
  DateSelect,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  EmptyState,
  Input,
  LinkCard,
  Progress,
  Prose,
  ScrollHeader,
  SiteHeader,
  SiteHeaderInner,
  SiteNav,
  Skeleton,
  Spinner,
  Switch,
  TableOfContents,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  ToggleGroup,
  ToggleGroupItem,
  Toast,
  ToastProvider,
  Tooltip,
  useToast,
} from '@oddmash/ui';
import type { ComponentId } from './content';
import { pickerLabels } from './component-previews';
import { Example } from './examples';
import { useLocale } from './locale';
import previewTokens from './preview-tokens.json';
import primitiveTokens from '../tokens/primitive.json';
import './gallery-live-examples.scss';

const projectName = 'Interaction Inspector';

const CreateProject = () => {
  const { t } = useLocale();
  const [state, setState] = useState<'idle' | 'creating' | 'created'>('idle');

  useEffect(() => {
    if (state === 'idle') return;
    const duration = primitiveTokens.primitive.duration[state === 'creating' ? 'ms-750' : 'ms-1600'].$value.value;
    const timeout = window.setTimeout(() => setState(state === 'creating' ? 'created' : 'idle'), duration);
    return () => window.clearTimeout(timeout);
  }, [state]);

  return (
    <div className="gallery-example-controls">
      <Button
        aria-busy={state === 'creating'}
        aria-disabled={state === 'creating' || undefined}
        onClick={() => { if (state !== 'creating') setState('creating'); }}
      >
        {state === 'creating' && <Spinner />}
        {state === 'created' && <span aria-hidden="true">✓ </span>}
        <span>{t(state === 'created' ? 'Project created' : 'Create project')}</span>
      </Button>
      <span role="status" className="gallery-visually-hidden">
        {state === 'created' ? t('Project created') : ''}
      </span>
    </div>
  );
};

const GalleryOverlay = ({ children }: { children: (container: HTMLElement) => ReactNode }) => {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);

  return (
    <>
      <div className="gallery-overlay-host" ref={setContainer} />
      {container && children(container)}
    </>
  );
};

const ProjectDialog = ({ container }: { container: HTMLElement }) => {
  const { t } = useLocale();
  const nameId = useId();
  const errorId = useId();
  const nameInput = useRef<HTMLInputElement>(null);
  const [invalid, setInvalid] = useState(false);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(projectName);
  const [draft, setDraft] = useState(name);

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => {
      if (nextOpen) {
        setDraft(name);
        setInvalid(false);
      }
      setOpen(nextOpen);
    }}>
      <div className="gallery-example-controls">
        <DialogTrigger asChild>
          <Button variant="secondary">{t('Edit project')}</Button>
        </DialogTrigger>
        <span role="status">{name === projectName ? '' : name}</span>
      </div>
      <DialogContent container={container}>
        <DialogTitle>{t('Project settings')}</DialogTitle>
        <DialogDescription className="gallery-visually-hidden">{t('Give your project a name.')}</DialogDescription>
        <form className="gallery-example-controls" onSubmit={(event) => {
          event.preventDefault();
          const trimmed = draft.trim();
          if (!trimmed) {
            setInvalid(true);
            nameInput.current?.focus({ preventScroll: true });
            return;
          }
          setName(trimmed);
          setOpen(false);
        }}>
          <label htmlFor={nameId}>{t('Project name')}</label>
          <Input
            ref={nameInput}
            id={nameId}
            value={draft}
            required
            aria-invalid={invalid || undefined}
            aria-describedby={invalid ? errorId : undefined}
            onChange={(event) => {
              setDraft(event.target.value);
              if (invalid && event.target.value.trim()) setInvalid(false);
            }}
          />
          <p id={errorId} className="gallery-field-error" role="alert">
            {invalid ? t('Enter a project name.') : ''}
          </p>
          <div className="gallery-example-actions">
            <DialogClose asChild><Button variant="secondary" size="sm">{t('Cancel')}</Button></DialogClose>
            <Button type="submit" size="sm">{t('Done')}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

const GalleryAlert = ({ container }: { container: HTMLElement }) => {
  const { t } = useLocale();
  const [visible, setVisible] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <>
      <Button ref={trigger} variant="secondary" onClick={() => setVisible(true)}>{t('Show alert')}</Button>
      <AlertDialog
        container={container}
        open={visible}
        title={t('Recording stopped')}
        confirmLabel={t('OK')}
        onConfirm={() => setVisible(false)}
        onCloseAutoFocus={event => {
          event.preventDefault();
          trigger.current?.focus({ preventScroll: true });
        }}
      >
        {t('Reconnect the inspector to continue capturing events.')}
      </AlertDialog>
    </>
  );
};

const GalleryCommands = ({ container }: { container: HTMLElement }) => {
  const { t } = useLocale();
  const [result, setResult] = useState('');

  return (
    <div className="gallery-example-controls">
      <CommandPalette
        container={container}
        trigger={<Button>{t('Commands')}</Button>}
        title={t('Commands')}
        description={t('Choose an action')}
        searchLabel={t('Search commands')}
        emptyLabel={t('No commands found')}
        dismissLabel={t('Close commands')}
        items={[
          { id: 'save', label: t('Save project'), onSelect: () => setResult(t('Project saved')) },
          { id: 'guide', label: t('Usage guide'), onSelect: () => setResult(t('Usage guide')) },
        ]}
      />
      <span role="status">{result}</span>
    </div>
  );
};

const ToastTrigger = () => {
  const { t } = useLocale();
  const { showToast, dismissToast } = useToast();
  const trigger = useRef<HTMLButtonElement>(null);
  const activeToast = useRef<string | undefined>(undefined);

  return (
    <Button ref={trigger} variant="secondary" onClick={() => {
      if (activeToast.current) dismissToast(activeToast.current);
      activeToast.current = showToast({
        title: t('Project saved'),
        tone: 'success',
        duration: previewTokens.toastDuration,
        restoreFocusTo: trigger.current,
      });
    }}>
      {t('Show toast')}
    </Button>
  );
};

const GalleryToast = ({ managed }: { managed: boolean }) => {
  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  const [showCount, setShowCount] = useState(0);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeAfterBlur = useRef(false);

  useEffect(() => {
    if (!open || managed) return;
    const timer = window.setTimeout(() => {
      if (trigger.current?.parentElement?.contains(document.activeElement) && document.activeElement !== trigger.current) {
        closeAfterBlur.current = true;
      } else {
        setOpen(false);
      }
    }, previewTokens.toastDuration);
    return () => window.clearTimeout(timer);
  }, [managed, open, showCount]);

  if (managed) {
    return (
      <ToastProvider className="gallery-toast-viewport" maxVisible={1} dismissLabel={t('Dismiss notification')}>
        <ToastTrigger />
      </ToastProvider>
    );
  }

  return (
    <div
      className="gallery-example-controls"
      onBlur={(event) => {
        if (closeAfterBlur.current && !event.currentTarget.contains(event.relatedTarget)) {
          closeAfterBlur.current = false;
          setOpen(false);
        }
      }}
    >
      <Button ref={trigger} variant="secondary" onClick={() => {
        closeAfterBlur.current = false;
        setShowCount((count) => count + 1);
        setOpen(true);
      }}>{t('Show toast')}</Button>
      <Toast
        className="gallery-toast"
        open={open}
        tone="success"
        title={t('Project saved')}
        dismissLabel={t('Dismiss notification')}
        onDismiss={() => {
          closeAfterBlur.current = false;
          trigger.current?.focus({ preventScroll: true });
          setOpen(false);
        }}
      />
    </div>
  );
};

const GalleryLoading = ({ kind }: { kind: 'progress' | 'spinner' | 'skeleton' }) => {
  const { t } = useLocale();
  const [visible, setVisible] = useState(false);
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    if (!visible || complete) return;
    const timer = window.setTimeout(() => setComplete(true), primitiveTokens.primitive.duration['ms-1600'].$value.value);
    return () => window.clearTimeout(timer);
  }, [complete, visible]);

  const running = visible && !complete;
  const label = kind === 'progress' ? 'Exporting events (65%)' : kind === 'spinner' ? 'Connecting to inspector' : 'Loading event details';
  const status = visible ? t(complete ? 'Done' : label) : '';
  const glyph = kind === 'progress' ? '▰' : kind === 'spinner' ? '◔' : '▤';

  return (
    <div className="gallery-example-controls gallery-loading-example" data-running={running || undefined}>
      {visible && (!complete || kind === 'progress') && <div className="gallery-loading-mark" aria-hidden="true">
        {kind === 'progress' && <Progress value={complete ? 100 : 65} max={100} data-om-progress-motion />}
        {kind === 'spinner' && <Spinner />}
        {kind === 'skeleton' && <><Skeleton /><Skeleton style={{ width: '65%' }} /></>}
      </div>}
      <div className={complete ? undefined : 'gallery-visually-hidden'} role="status">{status}</div>
      <Button variant="secondary" size="sm" onClick={() => {
        setVisible(!visible);
        setComplete(false);
      }}>{!visible && <span aria-hidden="true">{glyph} </span>}{t(visible ? 'Reset demo' : 'Show loading state')}</Button>
    </div>
  );
};

const GalleryContents = () => {
  const { t } = useLocale();
  const id = useId();
  const [selected, setSelected] = useState(`${id}-installation`);
  return (
    <TableOfContents
      label={t('On this page')}
      mobileLabel={t('Browse sections')}
      activeId={selected}
      headings={[
        { id: `${id}-installation`, label: t('Installation'), level: 2 },
        { id: `${id}-usage`, label: t('Usage guide'), level: 3 },
      ]}
      onNavigate={(heading, event) => {
        event.preventDefault();
        setSelected(heading.id);
      }}
    />
  );
};

const GalleryScrollHeader = () => {
  const { t } = useLocale();
  const [locked, setLocked] = useState(true);
  return (
    <div className="gallery-example-controls">
      <ScrollHeader locked={locked}><SiteHeaderInner><strong>Oddmash</strong></SiteHeaderInner></ScrollHeader>
      <Button variant="ghost" size="sm" aria-pressed={locked} onClick={() => setLocked(!locked)}>
        {t('Keep header visible')}
      </Button>
    </div>
  );
};

const LocalLinkSample = ({ type }: { type: 'link-controls' | 'link-card' | 'site-layout' }) => {
  const { t } = useLocale();
  const [selection, setSelection] = useState('');
  const choose = (event: MouseEvent<HTMLAnchorElement>, value: string) => {
    event.preventDefault();
    setSelection(value);
  };

  return (
    <div className="gallery-example-controls">
      {type === 'link-controls' && (
        <div className="gallery-example-actions">
          <ButtonLink href="#/link-controls" onClick={event => choose(event, 'Usage guide')}>{t('Read guide')}</ButtonLink>
        </div>
      )}
      {type === 'link-card' && (
        <LinkCard href="#/link-card" onClick={event => choose(event, 'Usage guide')}>
          <strong>{t('Usage guide')}</strong>
          <span className="om-link-card-arrow" aria-hidden="true">→</span>
        </LinkCard>
      )}
      {type === 'site-layout' && (
        <>
          <SiteHeader>
            <SiteHeaderInner>
              <strong>Oddmash</strong>
              <SiteNav aria-label={t('Header navigation example')}>
                <a href="#/site-layout" onClick={event => choose(event, 'Docs')}>{t('Docs')}</a>
                <a href="#/site-layout" onClick={event => choose(event, 'Examples')}>{t('Examples')}</a>
              </SiteNav>
            </SiteHeaderInner>
          </SiteHeader>
        </>
      )}
      <div role="status">
        {selection && <Card className="gallery-example-controls">
          <strong>{t(selection)}</strong>
          <span>{t('Learn how to use the library.')}</span>
        </Card>}
      </div>
    </div>
  );
};

const GalleryEmptyState = () => {
  const { t } = useLocale();
  const [captured, setCaptured] = useState(false);
  return (
    <EmptyState>
      <strong role="status">{t(captured ? 'Recorded events' : 'No events captured')}</strong>
      <Button variant="secondary" onClick={() => setCaptured(current => !current)}>
        {t(captured ? 'Reset demo' : 'Capture interactions')}
      </Button>
    </EmptyState>
  );
};

export const GalleryLiveExample = ({ id, children }: { id: ComponentId; children?: ReactNode }) => {
  const { t, locale } = useLocale();
  switch (id) {
    case 'button':
      return <CreateProject />;
    case 'input':
      return (
        <label className="gallery-sample-stack">
          {t('Project name')}
          <Input placeholder={t('Your next idea')} />
        </label>
      );
    case 'card':
      return <Card className="gallery-sample-card"><strong>{projectName}</strong><Badge>{t('Active')}</Badge></Card>;
    case 'badge':
      return <Badge tone="accent">{t('Active')}</Badge>;
    case 'switch':
      return <label className="example-choice"><Switch defaultChecked /> {t('Capture interactions')}</label>;
    case 'tabs':
      return (
        <Tabs defaultValue="activity" className="gallery-compact-tabs">
          <TabsList aria-label={t('Project views')} indicatorMotion="slide">
            <TabsTrigger value="activity">{t('Activity')}</TabsTrigger>
            <TabsTrigger value="settings">{t('Settings')}</TabsTrigger>
          </TabsList>
          <TabsContent value="activity">{t('Project created')}</TabsContent>
          <TabsContent value="settings">{t('Project settings')}</TabsContent>
        </Tabs>
      );
    case 'toggle-group':
      return (
        <ToggleGroup aria-label={t('View mode')} type="single" defaultValue="grid">
          <ToggleGroupItem value="grid">{t('Grid view')}</ToggleGroupItem>
          <ToggleGroupItem value="list">{t('List view')}</ToggleGroupItem>
        </ToggleGroup>
      );
    case 'avatar':
      return <Avatar label={t('Design team')}>DT</Avatar>;
    case 'code-block':
      return <CodeBlock><CodeBlockContent tabIndex={0} role="region" aria-label={t('Terminal code')}><code>npm install @oddmash/ui</code></CodeBlockContent></CodeBlock>;
    case 'dialog':
      return <GalleryOverlay>{container => <ProjectDialog container={container} />}</GalleryOverlay>;
    case 'tooltip':
      return <Tooltip content={t('Open the original reference')}><Button variant="secondary">{t('Reference')}</Button></Tooltip>;
    case 'command-palette':
      return <GalleryOverlay>{container => <GalleryCommands container={container} />}</GalleryOverlay>;
    case 'alert':
      return <GalleryOverlay>{container => <GalleryAlert container={container} />}</GalleryOverlay>;
    case 'toast':
    case 'toast-provider':
      return <GalleryToast managed={id === 'toast-provider'} />;
    case 'progress':
    case 'spinner':
    case 'skeleton':
      return <GalleryLoading kind={id} />;
    case 'date-select':
      return <DateSelect label={t('Date and time')} labels={pickerLabels(t, true)} minYear={2025} maxYear={2027} defaultValue="2026-11-25T14:30:42" required />;
    case 'date-picker':
      return <DatePicker label={t('Date')} labels={pickerLabels(t)} locale={locale} minYear={2025} maxYear={2027} defaultValue="2026-11-25" required />;
    case 'date-range-picker':
      return <DateRangePicker label={t('Date range')} startLabel={t('Start date')} endLabel={t('End date')} labels={pickerLabels(t)} locale={locale} minYear={2025} maxYear={2027} defaultValue={{ start: '2026-11-01', end: '2026-11-25' }} showCalendar={false} required />;
    case 'scroll-header':
      return <GalleryScrollHeader />;
    case 'empty-state':
      return <GalleryEmptyState />;
    case 'prose':
      return <Prose><strong>{t('Usage guide')}</strong><p>{t('Learn how to use the library.')}</p></Prose>;
    case 'table-of-contents':
      return <GalleryContents />;
    case 'link-controls':
    case 'link-card':
    case 'site-layout':
      return <LocalLinkSample type={id} />;
    default:
      return children ?? <Example id={id} />;
  }
};
