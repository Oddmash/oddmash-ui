import { staticTooltipHeading, staticTooltipUsage, staticTooltipCode } from './tooltip-static-example';
import { packageVersion } from './package-links';
import { useLocale } from './locale';
import { useState, type ReactNode } from 'react';
import {
  Button,
  Tooltip,
  ClipboardButton,
  Input,
  Select,
  Card,
  Badge,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Table,
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
  type ButtonProps,
} from '@oddmash/ui';
import { details, getGuideExampleImports, type ComponentId } from './content';
import { getComponentPreviews } from './component-previews';
import type { ExtendedComponentId } from './component-catalog';
import { PreviewFrame } from './preview-frame';
import './component-guide.scss';

const guideSections = [
  ['playground-heading', 'Playground'],
  ['usage-heading', 'Usage'],
  ['accessibility-heading', 'Accessibility'],
  ['api-heading', 'API reference'],
] as const;

const projectIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
    <path d="M3 6h6l2 2h10v11H3z" />
  </svg>
);

export const Arrow = () => <span aria-hidden="true">↗</span>;
export const Code = ({
  children,
  label = 'Example.tsx',
}: {
  children: string;
  label?: string;
}) => {
  const { t } = useLocale();
  return (
    <div className="code-block">
      <div className="code-toolbar">
        <span>{label}</span>
        <ClipboardButton
          text={children}
          labels={{
            idle: t('Copy code'),
            pending: t('Copying code'),
            copied: t('Copied'),
            error: t('Select the code to copy'),
          }}
        />
      </div>
      <pre tabIndex={0} role="region" aria-label={`${label} ${t('code')}`}>
        <code>{children}</code>
      </pre>
    </div>
  );
};
export const Preview = ({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) => <div className={`preview ${className}`}>{children}</div>;
export const Example = ({ id }: { id: ComponentId }) => {
  const { t, locale } = useLocale();
  const componentPreviews = getComponentPreviews(t, locale);
  const [name, setName] = useState('Interaction Inspector');
  const [draftName, setDraftName] = useState(name);
  const [open, setOpen] = useState(false);
  if (Object.hasOwn(componentPreviews, id)) {
    return (
      <div className="example-primitives">
        {componentPreviews[id as ExtendedComponentId]}
      </div>
    );
  }
  if (id === 'tooltip') return (
    <div className="guide-tooltip-example">
      <Tooltip content={t('Open the original reference')}><Button>{t('Reference')}</Button></Tooltip>
      <p>{t('Reveal a short description on hover or focus.')}</p>
    </div>
  );
  if (id === 'button')
    return (
      <div className="example-stack">
        <div className="button-row">
          <Button>
            {t('Create project')} <Arrow />
          </Button>
          <Button variant="secondary">
            {t('Cancel')}
          </Button>
          <Button variant="ghost">
            {t('Learn more')}
          </Button>
        </div>
      </div>
    );
  if (id === 'input')
    return (
      <div className="field-example">
        <label htmlFor="example-project">{t('Project name')}</label>
        <Input
          id="example-project"
          leadingIcon={projectIcon}
          placeholder={t('Your next idea')}
          aria-describedby="project-hint"
        />
        <p id="project-hint">{t('Use a short, memorable name.')}</p>
        <label htmlFor="example-error">{t('Repository URL')}</label>
        <Input
          id="example-error"
          defaultValue="not-a-url"
          aria-invalid="true"
          aria-describedby="repo-error"
        />
        <p id="repo-error" className="error-text">
          {t('Enter a valid repository URL.')}
        </p>
      </div>
    );
  if (id === 'card')
    return (
      <Card className="project-card">
        <div className="project-card-top">
          <span className="project-icon" aria-hidden="true">
            ⌘
          </span>
          <Badge tone="accent">{t('Active')}</Badge>
        </div>
        <h3>Interaction Inspector</h3>
        <p>{t('A clearer view of every interaction.')}</p>
        <span className="project-card-updated">{t('Updated just now')}</span>
      </Card>
    );
  if (id === 'badge')
    return (
      <div className="example-stack">
        <div className="button-row">
          <Badge tone="accent">
            <span className="status-dot" />
            {t('Active')}
          </Badge>
          <Badge>{t('Draft')}</Badge>
          <Badge>v{packageVersion}</Badge>
          <Badge tone="active">{t('Running')}</Badge>
          <Badge>{t('Waiting')}</Badge>
          <Badge tone="success">{t('Succeeded')}</Badge>
          <Badge tone="danger">{t('Failed')}</Badge>
          <Badge tone="warning">{t('Attention required')}</Badge>
          <Badge>{t('Unknown')}</Badge>
        </div>
        <p className="muted">{t('A little context. No extra noise.')}</p>
      </div>
    );
  if (id === 'tabs')
    return (
      <Tabs defaultValue="activity" className="tabs-example">
        <TabsList aria-label={t('Project views')} indicatorMotion="slide">
          <TabsTrigger value="activity">{t('Activity')}</TabsTrigger>
          <TabsTrigger value="settings">{t('Settings')}</TabsTrigger>
          <TabsTrigger value="members" disabled>
            {t('Members')}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="activity">
          <div className="activity-item">
            <span className="status-dot" />
            <div>
              <strong>{t('Project created')}</strong>
              <p>{t('Ready for your next idea.')}</p>
            </div>
            <span>{t('Just now')}</span>
          </div>
        </TabsContent>
        <TabsContent value="settings">
          <label htmlFor="tab-project">{t('Project name')}</label>
          <Input id="tab-project" defaultValue="Interaction Inspector" />
        </TabsContent>
      </Tabs>
    );
  return (
    <div className="example-stack">
      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          if (nextOpen) setDraftName(name);
          setOpen(nextOpen);
        }}
      >
        <DialogTrigger asChild>
          <Button variant="secondary">
            {t('Edit project')} <Arrow />
          </Button>
        </DialogTrigger>
        <DialogContent className="docs-dialog">
          <DialogTitle>{t('Project settings')}</DialogTitle>
          <DialogDescription>
            {t('Give your project a name.')}
          </DialogDescription>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!draftName.trim()) return;
              setName(draftName.trim());
              setOpen(false);
            }}
          >
            <label htmlFor="dialog-name">{t('Project name')}</label>
            <Input
              id="dialog-name"
              value={draftName}
              required
              onChange={(event) => setDraftName(event.target.value)}
            />
            <div className="dialog-actions">
              <DialogClose asChild>
                <Button variant="secondary">{t('Cancel')}</Button>
              </DialogClose>
              <Button type="submit">{t('Save changes')}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
export const ComponentPage = ({ id }: { id: ComponentId }) => {
  const { t } = useLocale();
  const [variant, setVariant] =
    useState<NonNullable<ButtonProps['variant']>>('primary');
  const [size, setSize] = useState<NonNullable<ButtonProps['size']>>('md');
  const [disabled, setDisabled] = useState(false);
  const info = details[id];
  const buttonCode = `<Button variant="${variant}" size="${size}"${disabled ? ' disabled' : ''}>\n  Create project\n</Button>`;
  const code = info.code || buttonCode;
  const exports = getGuideExampleImports(id);
  const sections = id === 'tooltip'
    ? [...guideSections, ['static-tooltip-heading', staticTooltipHeading] as const]
    : guideSections;
  const reactImport = info.reactImports
    ? `import { ${info.reactImports.join(', ')} } from 'react';\n`
    : '';
  return (
    <>
      <nav className="docs-section-links component-guide-sections" aria-label={t('Component guide sections')}>
        <span aria-hidden="true">{t('On this page')}</span>
        <ul role="list">
          {sections.map(([target, label]) => (
            <li key={target}><a href={`#/${id}#${target}`} onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
              if (event.currentTarget.hash !== location.hash) return;
              const heading = event.currentTarget.ownerDocument.getElementById(target);
              if (!heading) return;
              event.preventDefault();
              heading.focus({ preventScroll: true });
              heading.scrollIntoView({ block: 'start' });
            }}>{t(label)}</a></li>
          ))}
        </ul>
      </nav>
      <section className="doc-section component-guide-playground" aria-labelledby="playground-heading">
        <h2 id="playground-heading" tabIndex={-1}>{t('Playground')}</h2>
        <PreviewFrame
          preview={
            <Preview>
              {id === 'button' ? (
                <div className="example-stack">
                  <Button
                    variant={variant}
                    size={size}
                    disabled={disabled}
                  >
                    {t('Create project')} <Arrow />
                  </Button>
                </div>
              ) : (
                <Example id={id} />
              )}
            </Preview>
          }
          code={<Code>{`${reactImport}import { ${exports} } from '@oddmash/ui';\nimport '@oddmash/ui/styles.css';\n\n${code}`}</Code>}
          controls={id === 'button' && (
            <div className="playground-controls">
              <div className="playground-control">
                <label htmlFor="button-variant">{t('Variant')}</label>
                <Select
                  id="button-variant"
                  value={variant}
                  options={[
                    { value: 'primary', label: 'primary' },
                    { value: 'secondary', label: 'secondary' },
                    { value: 'ghost', label: 'ghost' },
                  ]}
                  onValueChange={(value) => setVariant(value as typeof variant)}
                />
              </div>
              <div className="playground-control">
                <label htmlFor="button-size">{t('Size')}</label>
                <Select
                  id="button-size"
                  value={size}
                  options={[
                    { value: 'md', label: 'md' },
                    { value: 'sm', label: 'sm' },
                  ]}
                  onValueChange={(value) => setSize(value as typeof size)}
                />
              </div>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={disabled}
                  onChange={(event) => setDisabled(event.target.checked)}
                />
                {t('Disabled')}
              </label>
            </div>
          )}
        />
      </section>
      <section className="doc-section" id="usage" aria-labelledby="usage-heading">
        <h2 id="usage-heading" tabIndex={-1}>{t('Usage')}</h2>
        <p className="body-copy">{t(info.usage)}</p>
      </section>
      <section className="doc-section" id="accessibility" aria-labelledby="accessibility-heading">
        <h2 id="accessibility-heading" tabIndex={-1}>{t('Accessibility')}</h2>
        <p className="body-copy">{t(info.accessibility)}</p>
      </section>
      <section className="doc-section" id="api" aria-labelledby="api-heading">
        <h2 id="api-heading" tabIndex={-1}>{t('API reference')}</h2>
        {id === 'dialog' && <p className="body-copy">
          {t('Dialog controls state. Put native attributes, className, style, and refs on DialogContent or the other rendered parts.')}
        </p>}
        <div
          className="table-scroll component-guide-api"
          tabIndex={0}
          role="region"
          aria-label={t('API reference table')}
        >
          <Table aria-labelledby="api-heading">
            <thead>
              <tr>
                <th scope="col">{t('Prop')}</th>
                <th scope="col">{t('Type')}</th>
                <th scope="col">{t('Default')}</th>
              </tr>
            </thead>
            <tbody>
              {info.props.map(([name, type, value]) => (
                <tr key={name}>
                  <th scope="row">
                    <code>{name}</code>
                  </th>
                  <td>{type}</td>
                  <td>
                    <code>{value}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      </section>
      {id === 'tooltip' && (
        <section className="doc-section" id="static-tooltip" aria-labelledby="static-tooltip-heading">
          <h2 id="static-tooltip-heading" tabIndex={-1}>{t(staticTooltipHeading)}</h2>
          <p className="body-copy">{t(staticTooltipUsage)}</p>
          <Code label="Example.html">{staticTooltipCode}</Code>
        </section>
      )}
    </>
  );
};
