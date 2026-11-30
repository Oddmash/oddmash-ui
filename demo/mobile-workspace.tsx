import { useLocale } from './locale';
import guideLocales from '../packages/mobile/guide-locales/navigation.json';

const components = [
  ['Bottom Sheet', 'bottom-sheet'],
  ['Adaptive Dialog', 'adaptive-dialog'],
  ['Swipe Action', 'swipe-action'],
  ['Pull to Refresh', 'pull-to-refresh'],
  ['Action Sheet', 'action-sheet'],
  ['Bottom Navigation', 'bottom-navigation'],
] as const;

export function MobileWorkspace() {
  const { locale, t } = useLocale();
  const localized = locale === 'en' ? undefined : guideLocales[locale];
  const guideUrl = (slug: string) => `./mobile/guide/${localized ? `${locale}/` : ''}${slug}/`;
  return (
    <section aria-labelledby="mobile-guides">
      <p><code>@oddmash/mobile-interactions</code> · {t('Experimental alpha')}</p>
      <p><a href="./mobile/#components">{t('Try all six Mobile examples')}</a></p>
      <h2 id="mobile-guides">{t('Component guides')}</h2>
      <ul>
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
}
