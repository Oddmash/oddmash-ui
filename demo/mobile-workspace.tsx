import { useLocale } from './locale';

const components = [
  ['Bottom Sheet', 'bottom-sheet'],
  ['Adaptive Dialog', 'adaptive-dialog'],
  ['Swipe Action', 'swipe-action'],
  ['Pull to Refresh', 'pull-to-refresh'],
  ['Action Sheet', 'action-sheet'],
  ['Bottom Navigation', 'bottom-navigation'],
] as const;

export function MobileWorkspace() {
  const { t } = useLocale();
  return (
    <section aria-labelledby="mobile-guides">
      <p><code>@oddmash/mobile-interactions</code> · {t('Experimental alpha')}</p>
      <p><a href="./mobile/#components">{t('Try all six Mobile examples')}</a></p>
      <h2 id="mobile-guides">{t('Component guides')}</h2>
      <ul>
        {components.map(([name, slug]) => (
          <li key={slug}><a href={`./mobile/guide/${slug}/`}>{name}</a></li>
        ))}
      </ul>
      <p>
        <a href="./mobile/guide/support/">{t('Support and limitations')}</a>{' · '}
        <a href="./mobile/guide/device-tests/">{t('Device verification')}</a>{' · '}
        <a href="./mobile/llms.txt">llms.txt</a>
      </p>
    </section>
  );
}
