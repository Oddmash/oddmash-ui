import { Badge, Card, Checkbox, Input, Progress, Radio, Skeleton, Slider, Spinner, Switch, Textarea } from '@oddmash/ui';
import { useLocale } from './locale';

const overlayTitles: Record<string, string> = {
  dialog: 'Project settings',
  alert: 'Recording stopped',
  'command-palette': 'Commands',
  'bottom-sheet': 'Filters',
  'adaptive-dialog': 'Edit profile',
  'action-sheet': 'Choose action',
};

export const GalleryPlayback = ({ id }: { id: string }) => {
  const { t } = useLocale();
  const title = overlayTitles[id];

  if (title) return (
    <Card className="gallery-playback-panel">
      <strong>{t(title)}</strong>
      {id === 'command-palette' ? <Input tabIndex={-1} value={t('Save project')} readOnly /> : (
        <span className="om-button om-button--secondary om-button--sm">{t(id === 'alert' ? 'OK' : 'Done')}</span>
      )}
    </Card>
  );

  switch (id) {
    case 'button':
      return <span className="om-button om-button--primary om-button--md">✓ {t('Project created')}</span>;
    case 'input':
      return <label className="gallery-sample-stack">{t('Project name')}<Input tabIndex={-1} value="Interaction Inspector" readOnly /></label>;
    case 'textarea':
      return <label className="gallery-sample-stack">{t('Release notes')}<Textarea tabIndex={-1} value={t('Project saved')} rows={3} readOnly /></label>;
    case 'switch':
      return <label className="example-choice"><Switch tabIndex={-1} checked={false} readOnly /> {t('Capture interactions')}</label>;
    case 'checkbox':
      return <label className="example-choice"><Checkbox tabIndex={-1} checked={false} readOnly /> {t('Capture keyboard events')}</label>;
    case 'field':
      return <fieldset className="om-field"><legend>{t('Events to capture')}</legend><label className="example-choice"><Checkbox tabIndex={-1} checked readOnly /> {t('Pointer')}</label></fieldset>;
    case 'radio':
      return <label className="example-choice"><Radio tabIndex={-1} checked readOnly /> {t('Oldest first')}</label>;
    case 'slider':
      return <label className="gallery-sample-stack">{t('Width')}<Slider tabIndex={-1} min={100} max={600} value={520} readOnly /></label>;
    case 'progress':
      return <Progress className="gallery-playback-progress" max={100} value={65} />;
    case 'spinner':
      return <Spinner />;
    case 'skeleton':
      return <div className="gallery-sample-stack"><Skeleton /><Skeleton style={{ width: '65%' }} /></div>;
    case 'tabs':
    case 'toggle-group':
      return <div className="gallery-example-controls"><span className="om-button om-button--secondary om-button--sm">{t(id === 'tabs' ? 'Settings' : 'List view')}</span><span>{t('Project settings')}</span></div>;
    case 'select':
    case 'locale-picker':
      return <Card className="gallery-playback-panel"><span>{t(id === 'select' ? 'Staging' : 'English')}</span><Badge>{id === 'select' ? t('Production') : '한국어'} ✓</Badge></Card>;
    case 'date-select':
    case 'date-picker':
    case 'date-range-picker':
    case 'date-calendar':
      return <Card className="gallery-playback-panel"><strong>{t('Calendar')}</strong><div className="gallery-playback-row"><span>23</span><span>24</span><Badge tone="accent">25</Badge><span>26</span><span>27</span></div></Card>;
    case 'pagination':
      return <Card className="gallery-playback-panel gallery-playback-row"><span>1</span><Badge tone="accent">2</Badge><span>3</span><span>→</span></Card>;
    case 'docs-navigation':
    case 'table-of-contents':
    case 'breadcrumbs':
      return <Card className="gallery-playback-panel gallery-playback-row"><span>{t('Installation')}</span><span>→</span><Badge>{t('Usage guide')}</Badge></Card>;
    case 'tooltip':
      return <div className="gallery-example-controls"><Badge>{t('Open the original reference')}</Badge><span className="om-button om-button--secondary om-button--sm">{t('Reference')}</span></div>;
    case 'toast':
    case 'toast-provider':
      return <Card className="gallery-playback-panel">✓ {t('Project saved')}</Card>;
    case 'clipboard-button':
    case 'code-block':
      return <div className="gallery-example-controls"><code>npm install @oddmash/ui</code><Badge>✓ {t('Copied')}</Badge></div>;
    case 'accordion':
      return <Card className="gallery-playback-panel"><strong>{t('Usage guide')} −</strong><span>{t('Learn how to use the library.')}</span></Card>;
    case 'empty-state':
      return <Card className="gallery-playback-panel"><strong>{t('Recorded events')}</strong><Badge>{t('Active')}</Badge></Card>;
    case 'pull-to-refresh':
      return <div className="gallery-example-controls"><Spinner /><span>{t('Refreshed')}</span></div>;
    case 'swipe-action':
      return <Card className="gallery-playback-panel gallery-playback-row"><span>{t('Project update')}</span><Badge>{t('Archive')}</Badge></Card>;
    case 'bottom-navigation':
      return <Card className="gallery-playback-panel gallery-playback-row"><span>{t('Overview')}</span><Badge>{t('Projects')}</Badge></Card>;
    default:
      return null;
  }
};
