import {
  ActionSheet,
  AdaptiveDialog,
  BottomNavigation,
  BottomSheet,
  Button,
  Input,
  PullToRefresh,
  SwipeAction,
  type BottomNavigationItem,
} from '@oddmash/ui';
import { useId, useRef, useState, type ComponentType } from 'react';
import guideLocales from '../packages/mobile/guide-locales/navigation.json';
import { useLocale, type Locale } from './locale';
import { getRefreshLabels, getSheetLabels } from './mobile-preview-labels';
import './gallery-mobile-examples.scss';

export const mobileGalleryItems = [
  { id: 'bottom-sheet', title: 'Bottom Sheet', description: 'Reveal a panel from the bottom edge.', category: 'overlays' },
  { id: 'adaptive-dialog', title: 'Adaptive Dialog', description: 'Open a dialog that adapts to the screen.', category: 'overlays' },
  { id: 'swipe-action', title: 'Swipe Action', description: 'Reveal actions by swiping a row.', category: 'navigation' },
  { id: 'pull-to-refresh', title: 'Pull to Refresh', description: 'Pull down to refresh a view.', category: 'feedback' },
  { id: 'action-sheet', title: 'Action Sheet', description: 'Choose from a list of actions.', category: 'overlays' },
  { id: 'bottom-navigation', title: 'Bottom Navigation', description: 'Switch destinations from a bottom bar.', category: 'navigation' },
] as const;

export type MobileGalleryId = (typeof mobileGalleryItems)[number]['id'];

export const getMobileGalleryTitle = (id: MobileGalleryId, locale: Locale) =>
  locale === 'en'
    ? mobileGalleryItems.find((item) => item.id === id)!.title
    : guideLocales[locale].titles[id];

export const getMobileGalleryHref = (id: MobileGalleryId, locale: Locale) =>
  `./mobile/guide/${locale === 'en' ? '' : `${locale}/`}${id}/`;

const FilterSheet = () => {
  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <>
      <Button ref={trigger} aria-haspopup="dialog" onClick={() => {
        setDraft(filter ?? '');
        setOpen(true);
      }}>{t('Open filters')}</Button>
      <output role="status">{filter !== null && `${t('Filters')}: ${filter || t('All')}`}</output>
      <BottomSheet
        title={t('Filters')}
        open={open}
        onOpenChange={setOpen}
        returnFocusRef={trigger}
        labels={getSheetLabels(t)}
      >
        <form className="gallery-mobile-form" onSubmit={(event) => {
          event.preventDefault();
          setFilter(draft.trim());
          setOpen(false);
        }}>
          <label>
            {t('Search')}
            <Input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={t('Search products')} />
          </label>
          <Button type="submit">{t('Apply filters')}</Button>
        </form>
      </BottomSheet>
    </>
  );
};

const ProfileDialog = () => {
  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('Alex');
  const [draft, setDraft] = useState(name);
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <>
      <output role="status">{name}</output>
      <Button ref={trigger} aria-haspopup="dialog" onClick={() => {
        setDraft(name);
        setOpen(true);
      }}>{t('Edit profile')}</Button>
      <AdaptiveDialog
        title={t('Edit profile')}
        open={open}
        onOpenChange={setOpen}
        returnFocusRef={trigger}
        labels={getSheetLabels(t)}
      >
        <form className="gallery-mobile-form" onSubmit={(event) => {
          event.preventDefault();
          if (!draft.trim()) return;
          setName(draft.trim());
          setOpen(false);
        }}>
          <label>
            {t('Name')}
            <Input required value={draft} onChange={(event) => setDraft(event.target.value)} />
          </label>
          <Button type="submit">{t('Done')}</Button>
        </form>
      </AdaptiveDialog>
    </>
  );
};

const ArchiveAction = () => {
  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  const [archived, setArchived] = useState(false);

  return (
    <SwipeAction
      label={t('Show actions')}
      hideLabel={t('Hide actions')}
      open={open}
      onOpenChange={setOpen}
      actions={
        <Button
          variant="secondary"
          onClick={() => {
            setArchived((current) => !current);
            setOpen(false);
          }}
        >
          {t(archived ? 'Restore' : 'Archive')}
        </Button>
      }
    >
      <span role="status">{t(archived ? 'Message archived' : 'Project update')}</span>
    </SwipeAction>
  );
};

const RefreshList = () => {
  const { t } = useLocale();
  const [revision, setRevision] = useState(0);

  return (
    <PullToRefresh
      label={t('Refresh')}
      labels={getRefreshLabels(t)}
      onRefresh={() => setRevision((current) => current + 1)}
    >
      <span>{t('Revision')} {revision}</span>
    </PullToRefresh>
  );
};

const DocumentActions = () => {
  const { t } = useLocale();
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState('');
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <>
      <Button ref={trigger} aria-haspopup="dialog" onClick={() => setOpen(true)}>{t('Choose action')}</Button>
      <ActionSheet
        title={t('Choose action')}
        open={open}
        onOpenChange={setOpen}
        returnFocusRef={trigger}
        cancelLabel={t('Cancel')}
        actions={[
          { id: 'Share', label: t('Share') },
          { id: 'Duplicate', label: t('Duplicate') },
        ]}
        onSelect={setChoice}
      />
      <span role="status">{choice && t(choice)}</span>
    </>
  );
};

const destinations = [
  { id: 'inbox', label: 'Inbox' },
  { id: 'projects', label: 'Projects' },
  { id: 'account', label: 'Account' },
] as const;

const WorkspaceNavigation = () => {
  const { locale, t } = useLocale();
  const id = useId();
  const [destination, setDestination] = useState<(typeof destinations)[number]['id']>('inbox');
  const items: BottomNavigationItem[] = destinations.map(({ id: key, label }) => ({
    id: key,
    href: `#${id}-${key}`,
    label: t(label),
    onClick: (event) => {
      event.preventDefault();
      setDestination(key);
    },
  }));

  return (
    <>
      <div aria-live="polite">
        {destinations.map(({ id: key, label }) => (
          <div key={key} id={`${id}-${key}`} hidden={destination !== key}>{t(label)}</div>
        ))}
      </div>
      <BottomNavigation
        label={getMobileGalleryTitle('bottom-navigation', locale)}
        items={items}
        activeId={destination}
      />
    </>
  );
};

const examples = {
  'bottom-sheet': FilterSheet,
  'adaptive-dialog': ProfileDialog,
  'swipe-action': ArchiveAction,
  'pull-to-refresh': RefreshList,
  'action-sheet': DocumentActions,
  'bottom-navigation': WorkspaceNavigation,
} satisfies Record<MobileGalleryId, ComponentType>;

export const GalleryMobileExample = ({ id }: { id: MobileGalleryId }) => {
  const Example = examples[id];

  return (
    <div className="gallery-mobile-example" data-gallery-mobile={id}>
      <Example />
    </div>
  );
};
