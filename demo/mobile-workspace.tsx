import { Button, Input, BottomSheet, AdaptiveDialog, SwipeAction, PullToRefresh, ActionSheet, BottomNavigation } from '@oddmash/ui';
import { useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { useLocale } from './locale';
import { repositoryUrl } from './package-links';
import { getRefreshLabels, getSheetLabels } from './mobile-preview-labels';
import guideLocales from '../packages/mobile/guide-locales/navigation.json';
import galleryTokens from './motion-gallery/gallery-tokens.json';
import './mobile-showcase.scss';

const components = [
  ['Bottom Sheet', 'bottom-sheet'],
  ['Adaptive Dialog', 'adaptive-dialog'],
  ['Swipe Action', 'swipe-action'],
  ['Pull to Refresh', 'pull-to-refresh'],
  ['Action Sheet', 'action-sheet'],
  ['Bottom Navigation', 'bottom-navigation'],
] as const;

const MobileExample = ({ title, id, children }: { title: string; id: string; children: ReactNode }) => (
  <section className="mobile-showcase-example" data-mobile-example={id}>
    <h3>{title}</h3>
    <div className="mobile-showcase-stage">{children}</div>
  </section>
);

export const MobileWorkspace = () => {
  const { locale, t } = useLocale();
  const sheetLabels = getSheetLabels(t);
  const localized = locale === 'en' ? undefined : guideLocales[locale];
  const guideUrl = (slug: string) => `./mobile/guide/${localized ? `${locale}/` : ''}${slug}/`;
  const [sheet, setSheet] = useState(false);
  const [dialog, setDialog] = useState(false);
  const [actions, setActions] = useState(false);
  const [archived, setArchived] = useState(false);
  const [swipeOpen, setSwipeOpen] = useState(false);
  const [revision, setRevision] = useState(0);
  const [choice, setChoice] = useState('');
  const [destination, setDestination] = useState('inbox');
  const sheetTrigger = useRef<HTMLButtonElement>(null);
  const dialogTrigger = useRef<HTMLButtonElement>(null);
  const actionTrigger = useRef<HTMLButtonElement>(null);
  const title = (index: number) => localized?.titles[components[index][1]] ?? components[index][0];
  const example = (index: number, children: ReactNode) => <MobileExample title={title(index)} id={components[index][1]}>{children}</MobileExample>;
  const items = ['inbox', 'projects', 'account'].map((id, index) => ({
    id, href: '#/mobile-interactions', label: t(['Inbox', 'Projects', 'Account'][index]),
    onClick: (event: MouseEvent<HTMLAnchorElement>) => { event.preventDefault(); setDestination(id); },
  }));

  return (
    <section aria-labelledby="mobile-examples" className="mobile-showcase" style={{ '--showcase-min': galleryTokens.previewMinimum, '--mobile-showcase-column-min': galleryTokens.mobileColumnMinimum } as CSSProperties}>
      <div className="mobile-showcase-meta">
        <p><code>@oddmash/ui</code> · {t('Experimental alpha')}</p>
        <a href="./mobile/#components">{t('Try all six Mobile examples')} <span aria-hidden="true">↗</span></a>
        <a href={`${repositoryUrl}/blob/main/docs/native-frontends${locale === 'en' ? '' : `.${locale}`}.md`}>
          {t('Native setup for SwiftUI, Compose, and Flutter')} <span aria-hidden="true">↗</span>
        </a>
      </div>
      <h2 id="mobile-examples" className="sr-only">{t('Live examples')}</h2>
      <div className="mobile-showcase-examples">
        {example(0, <>
          <Button ref={sheetTrigger} onClick={() => setSheet(true)}>{t('Open filters')}</Button>
          <BottomSheet title={t('Filters')} open={sheet} onOpenChange={setSheet} returnFocusRef={sheetTrigger} labels={sheetLabels}>
            <label>{t('Search')} <Input placeholder={t('Search products')} /></label>
            <Button onClick={() => setSheet(false)}>{t('Apply filters')}</Button>
          </BottomSheet>
        </>)}
        {example(1, <>
          <Button ref={dialogTrigger} onClick={() => setDialog(true)}>{t('Edit profile')}</Button>
          <AdaptiveDialog title={t('Edit profile')} open={dialog} onOpenChange={setDialog} returnFocusRef={dialogTrigger} labels={sheetLabels}>
            <label>{t('Name')} <Input defaultValue="Alex" /></label>
            <Button onClick={() => setDialog(false)}>{t('Done')}</Button>
          </AdaptiveDialog>
        </>)}
        {example(2, <div className="mobile-showcase-swipe">
          <SwipeAction label={t('Show actions')} hideLabel={t('Hide actions')} open={swipeOpen} onOpenChange={setSwipeOpen} actions={
            <Button onClick={() => { setArchived(value => !value); setSwipeOpen(false); }}>{t(archived ? 'Restore' : 'Archive')}</Button>
          }><span>{t(archived ? 'Message archived' : 'Project update')}</span></SwipeAction>
        </div>)}
        {example(3, <PullToRefresh label={t('Refresh')} labels={getRefreshLabels(t)} onRefresh={() => setRevision(value => value + 1)}>
          <p>{t('Revision')} {revision}</p>
        </PullToRefresh>)}
        {example(4, <>
          <Button ref={actionTrigger} onClick={() => setActions(true)}>{t('Choose action')}</Button>
          <ActionSheet title={t('Choose action')} open={actions} onOpenChange={setActions} returnFocusRef={actionTrigger} cancelLabel={t('Cancel')}
            actions={[{ id: 'Share', label: t('Share') }, { id: 'Duplicate', label: t('Duplicate') }]} onSelect={setChoice} />
          <p role="status">{choice && t(choice)}</p>
        </>)}
        {example(5, <>
          <p role="status">{items.find(item => item.id === destination)?.label}</p>
          <BottomNavigation label={title(5)} items={items} activeId={destination} />
        </>)}
      </div>
      <h2 id="mobile-guides">{t('Component guides')}</h2>
      <ul className="mobile-showcase-index">
        {components.map(([name, slug]) => (
          <li key={slug}><a href={guideUrl(slug)}>{localized?.titles[slug] ?? name}</a></li>
        ))}
      </ul>
      <p>
        <a href={guideUrl('support')}>{t('Support and limitations')}</a>{' · '}
        <a href={guideUrl('device-tests')}>{t('Device verification')}</a>{' · '}
        <a href="./mobile/llms.txt">llms.txt</a>
      </p>
    </section>
  );
};
