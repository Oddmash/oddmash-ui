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
  TableOfContents,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  ToggleGroup,
  ToggleGroupItem,
  Toast,
  Tooltip,
} from '@oddmash/ui';
import type { ComponentId } from './content';
import { Example } from './examples';
import { useLocale } from './locale';
import { ToastProviderPreview } from './notification-previews';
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

const GalleryToast = () => {
  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  const [showCount, setShowCount] = useState(0);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeAfterBlur = useRef(false);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      if (trigger.current?.parentElement?.contains(document.activeElement) && document.activeElement !== trigger.current) {
        closeAfterBlur.current = true;
      } else {
        setOpen(false);
      }
    }, previewTokens.toastDuration);
    return () => window.clearTimeout(timer);
  }, [open, showCount]);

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

const GalleryTooltip = ({ playing }: { playing: boolean }) => {
  const { t, locale } = useLocale();
  const description = t('Open the original reference');

  return (
    <div className="gallery-tooltip-demo" data-cue-playing={playing || undefined}>
      <div className="gallery-tooltip-target">
        <Tooltip content={description}>
          <ButtonLink href={`./reference/${locale}/tooltip/`} variant="secondary">{t('Reference')}</ButtonLink>
        </Tooltip>
        <div className="gallery-tooltip-cue" aria-hidden="true">
          <span className="gallery-tooltip-cue-message">{description}</span>
          <svg className="gallery-tooltip-cue-pointer" viewBox="0 0 20 20" focusable="false">
            <path d="M4 2l12 9-6 1.2-2.6 5.2L4 2Z" fill="currentColor" />
          </svg>
        </div>
      </div>
      <small className="gallery-tooltip-hint">{t('Reveal a short description on hover or focus.')}</small>
    </div>
  );
};

const GallerySkeleton = ({ playing }: { playing: boolean }) => {
  const { t } = useLocale();

  return (
    <div className="gallery-skeleton-example" data-motion-running={playing || undefined}>
      <div className="gallery-skeleton-content" aria-hidden="true">
        <Skeleton className="gallery-skeleton-avatar" />
        <div className="gallery-skeleton-lines">
          <Skeleton />
          <Skeleton />
        </div>
      </div>
      <small>{t('Loading event details')}</small>
    </div>
  );
};

const GalleryLoading = ({ kind }: { kind: 'progress' | 'spinner' }) => {
  const { t } = useLocale();
  const [visible, setVisible] = useState(false);
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    if (!visible || complete) return;
    const timer = window.setTimeout(() => setComplete(true), primitiveTokens.primitive.duration['ms-1600'].$value.value);
    return () => window.clearTimeout(timer);
  }, [complete, visible]);

  const running = visible && !complete;
  const label = kind === 'progress' ? 'Exporting events (65%)' : 'Connecting to inspector';
  const status = visible ? t(complete ? 'Done' : label) : '';
  const glyph = kind === 'progress' ? '▰' : '◔';

  return (
    <div className="gallery-example-controls gallery-loading-example" data-running={running || undefined}>
      {visible && (!complete || kind === 'progress') && <div className="gallery-loading-mark" aria-hidden="true">
        {kind === 'progress' && <Progress value={complete ? 100 : 65} max={100} data-om-progress-motion />}
        {kind === 'spinner' && <Spinner />}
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
  const article = useRef<HTMLElement>(null);
  const sections = [
    { id: `${id}-installation`, label: t('Installation'), body: t('Install the package.') },
    { id: `${id}-usage`, label: t('Usage guide'), body: t('Learn how to use the library.') },
  ];
  const [selected, setSelected] = useState(sections[0].id);

  return (
    <div className="gallery-toc-example">
      <TableOfContents
        label={t('On this page')}
        mobileLabel={t('Browse sections')}
        activeId={selected}
        headings={sections}
        onNavigate={(heading, event) => {
          const pane = article.current;
          const target = pane?.ownerDocument.getElementById(heading.id);
          const section = target?.parentElement;
          if (!pane || !target || !section || !pane.contains(section)) return;
          event.preventDefault();
          const top = section.getBoundingClientRect().top - pane.getBoundingClientRect().top - pane.clientTop;
          pane.scrollTop += top;
          setSelected(heading.id);
          target.focus({ preventScroll: true });
        }}
      />
      <article ref={article} className="gallery-toc-article" aria-label={t('Usage guide')} onScroll={(event) => {
        const pane = event.currentTarget;
        const top = pane.getBoundingClientRect().top + pane.clientTop;
        const visibleHeading = Array.from(pane.children).reverse().find(section =>
          section.getBoundingClientRect().top <= top + 1,
        )?.firstElementChild;
        if (visibleHeading?.id) setSelected(visibleHeading.id);
      }}>
        {sections.map(section => (
          <section key={section.id}>
            <h3 id={section.id} tabIndex={-1}>{section.label}</h3>
            <p>{section.body}</p>
          </section>
        ))}
      </article>
    </div>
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
      <small>{t('Scroll down to hide the header and slightly upward to reveal it.')}</small>
    </div>
  );
};

const LocalLinkSample = ({ type }: { type: 'link-controls' | 'link-card' | 'site-layout' }) => {
  const { t } = useLocale();
  const id = useId();
  const [selection, setSelection] = useState('');
  const guideId = `${id}-guide`;
  const examplesId = `${id}-examples`;
  const choose = (event: MouseEvent<HTMLAnchorElement>, targetId: string) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    setSelection(targetId);
  };

  return (
    <div className="gallery-example-controls">
      {type === 'link-controls' && (
        <div className="gallery-example-actions">
          <ButtonLink href={`#${encodeURIComponent(guideId)}`} onClick={event => choose(event, guideId)}>{t('Read guide')}</ButtonLink>
        </div>
      )}
      {type === 'link-card' && (
        <LinkCard href={`#${encodeURIComponent(guideId)}`} onClick={event => choose(event, guideId)}>
          <strong>{t('Usage guide')}</strong>
          <span className="om-link-card-arrow" aria-hidden="true">→</span>
        </LinkCard>
      )}
      {type === 'site-layout' && (
        <SiteHeader>
          <SiteHeaderInner>
            <strong>Oddmash</strong>
            <SiteNav aria-label={t('Header navigation example')}>
              <a href={`#${encodeURIComponent(guideId)}`} aria-current={selection === guideId ? 'location' : undefined}
                onClick={event => choose(event, guideId)}>{t('Docs')}</a>
              <a href={`#${encodeURIComponent(examplesId)}`} aria-current={selection === examplesId ? 'location' : undefined}
                onClick={event => choose(event, examplesId)}>{t('Examples')}</a>
            </SiteNav>
          </SiteHeaderInner>
        </SiteHeader>
      )}
      <div className="gallery-link-result" data-selected={selection || undefined}>
        <div id={guideId} hidden={selection !== guideId}>
          <Card className="gallery-example-controls">
            <strong>{t(type === 'site-layout' ? 'Docs' : 'Usage guide')}</strong>
            <span>{t('Learn how to use the library.')}</span>
          </Card>
        </div>
        {type === 'site-layout' && (
          <div id={examplesId} hidden={selection !== examplesId}>
            <Card className="gallery-example-controls">
              <strong>{t('Examples')}</strong>
              <span>{t('Check the available props and defaults.')}</span>
            </Card>
          </div>
        )}
      </div>
      <span role="status" className="gallery-visually-hidden">
        {selection === guideId ? t(type === 'site-layout' ? 'Docs' : 'Usage guide') : selection === examplesId ? t('Examples') : ''}
      </span>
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

export const GalleryLiveExample = ({ id, children, playing = false }: {
  id: ComponentId;
  children?: ReactNode;
  playing?: boolean;
}) => {
  const { t } = useLocale();
  switch (id) {
    case 'button':
      return <CreateProject />;
    case 'card':
      return <Card className="gallery-sample-card"><strong>{projectName}</strong><Badge>{t('Active')}</Badge></Card>;
    case 'badge':
      return <Badge tone="accent">{t('Active')}</Badge>;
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
      return <GalleryTooltip playing={playing} />;
    case 'command-palette':
      return <GalleryOverlay>{container => <GalleryCommands container={container} />}</GalleryOverlay>;
    case 'alert':
      return <GalleryOverlay>{container => <GalleryAlert container={container} />}</GalleryOverlay>;
    case 'toast':
      return <GalleryToast />;
    case 'toast-provider':
      return <ToastProviderPreview t={t} gallery />;
    case 'progress':
    case 'spinner':
      return <GalleryLoading kind={id} />;
    case 'skeleton':
      return <GallerySkeleton playing={playing} />;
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
