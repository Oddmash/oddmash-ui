import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import {
  languages,
  LocaleProvider,
  readLocale,
  useLocale,
  type Locale,
} from './locale';
import { createRoot } from 'react-dom/client';
import { Button, CommandPalette, IconButton, Kbd, PlatformLink, PlatformLinks, Select } from '@oddmash/ui';
import { pages, componentIds, type PageId, type ComponentId } from './content';
import { Arrow, ComponentPage } from './examples';
import { Colors, Typography, TokenExplorer, Installation } from './foundations';
import '@oddmash/ui/styles.css';
import './fonts.scss';
import './style.scss';
import './interaction-lab.scss';
import './brand.scss';
import './docs-shell.scss';
import InteractionLab from './interaction-lab';
import { TimelineFilters } from './timeline-filters';
import { RadiusLab } from './radius-lab';
import { MobileWorkspace } from './mobile-workspace';
import { MotionGallery } from './motion-gallery/gallery';
import { npmPackageUrl, repositoryUrl, packageMinorVersion } from './package-links';
import { readThemePreference, readSystemTheme, themeOptions, type ThemePreference } from './theme';
import { ComponentGallery, componentSearchKeywords, type GalleryFilters } from './component-gallery';
import { getMobileGalleryHref, getMobileGalleryTitle, mobileGalleryItems } from './gallery-mobile-examples';
import docsShellTokens from './docs-shell-tokens.json';
import { DocsDirectoryContent } from './docs-directory';

const readPage = (hash = location.hash): PageId => {
  const candidate = hash.slice(2);
  if (candidate.startsWith('motion-gallery/')) return 'motion-gallery';
  return pages.find((page) => page.id === candidate)?.id ?? 'overview';
};
const sections = [
  { id: 'overview', label: 'Components' },
  { id: 'patterns', label: 'Patterns' },
  { id: 'tokens', label: 'Design tokens' },
  { id: 'installation', label: 'Installation' },
] as const;

const SectionDirectory = ({ section, omit }: { section: 'Patterns' | 'Foundations'; omit: PageId }) => {
  const { t } = useLocale();
  return (
    <ul className="pattern-directory" role="list" aria-label={t(section)}>
      {pages.filter((entry) => entry.group === section && entry.id !== omit).map((entry) => (
        <li key={entry.id}>
          <a href={`#/${entry.id}`}>
            <span className="directory-title">{t(entry.title)}</span>
            <span className="directory-arrow" aria-hidden="true">↗</span>
            <span className="directory-description">{t(entry.description)}</span>
          </a>
        </li>
      ))}
    </ul>
  );
};

type GalleryPosition = { scroll: number; href: string };
type GalleryVisit = GalleryPosition & { filters: GalleryFilters; id?: string };

const readGalleryVisit = (): GalleryVisit | undefined => window.history.state?.componentGallery;

const writeGalleryVisit = (visit: GalleryVisit) => {
  window.history.replaceState({ ...window.history.state, componentGallery: visit }, '');
};

const galleryVisitKey = (id: string) => `om-docs-gallery-visit:${id}`;

const readPersistedGalleryVisit = (visit = readGalleryVisit()): GalleryVisit | undefined => {
  if (!visit?.id) return visit;
  try {
    const saved = sessionStorage.getItem(galleryVisitKey(visit.id));
    const restored = saved ? JSON.parse(saved) as GalleryVisit : undefined;
    if (restored?.id === visit.id) return restored;
  } catch {}
  return visit;
};

const persistGalleryVisit = (visit: GalleryVisit) => {
  if (!visit.id) return;
  try {
    sessionStorage.setItem(galleryVisitKey(visit.id), JSON.stringify(visit));
  } catch {}
};

const App = ({ onLocale }: { onLocale: (locale: Locale) => void }) => {
  const { locale, t } = useLocale();
  const [page, setPage] = useState<PageId>(readPage);
  const [themePreference, setThemePreference] = useState<ThemePreference>(readThemePreference);
  const [systemTheme, setSystemTheme] = useState(readSystemTheme);
  const theme = themePreference === 'system' ? systemTheme : themePreference;
  const [filters, setFilters] = useState<GalleryFilters>(() => readPersistedGalleryVisit()?.filters ?? { query: '', category: 'all' });
  const [galleryPosition, setGalleryPosition] = useState<GalleryPosition>(() => readPersistedGalleryVisit() ?? { scroll: 0, href: '' });
  const latestGalleryPosition = useRef(galleryPosition);
  const galleryVisits = useRef(new Map<string, GalleryVisit>());
  const trackGallery = (nextFilters: GalleryFilters, href = '') => {
    const visit = { id: readGalleryVisit()?.id, scroll: window.scrollY, href, filters: nextFilters };
    latestGalleryPosition.current = visit;
    if (visit.id) galleryVisits.current.set(visit.id, visit);
    persistGalleryVisit(visit);
    return visit;
  };
  const rememberGallery = (href = '') => writeGalleryVisit(trackGallery(filters, href));
  const updateGalleryFilters = (nextFilters: GalleryFilters) => {
    trackGallery(nextFilters);
    setFilters(nextFilters);
  };
  const [menu, setMenu] = useState(false);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const sidebar = useRef<HTMLElement>(null);
  const main = useRef<HTMLElement>(null);
  const docsTop = useRef<HTMLDivElement>(null);
  const closeDirectory = () => {
    setMenu(false);
    menuToggle.current?.focus();
  };
  useLayoutEffect(() => {
    const header = docsTop.current;
    const shell = header?.parentElement;
    if (!header || !shell) return;
    const measure = () => shell.style.setProperty('--docs-sticky-inset', `${header.getBoundingClientRect().height}px`);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);
  useLayoutEffect(() => {
    const heading = main.current?.querySelector<HTMLElement>('h1');
    const returnLink = page === 'overview' && galleryPosition.href
      ? Array.from(main.current?.querySelectorAll<HTMLAnchorElement>('.gallery-link') ?? [])
        .find((link) => link.getAttribute('href') === galleryPosition.href)
      : undefined;
    (returnLink || heading)?.focus({ preventScroll: true });
    window.scrollTo(0, page === 'overview' ? galleryPosition.scroll : 0);
  }, [page, galleryPosition]);
  useLayoutEffect(() => {
    if (page !== 'overview') return;
    const stored = readGalleryVisit();
    const id = stored?.id ?? crypto.getRandomValues(new Uint32Array(4)).join('-');
    const initialVisit = stored?.id
      ? (readPersistedGalleryVisit(stored) ?? stored)
      : { ...galleryPosition, filters, id };
    if (!stored?.id) writeGalleryVisit(initialVisit);

    const trackScroll = () => {
      if (readPage() !== 'overview' || readGalleryVisit()?.id !== id) return;
      const visit = galleryVisits.current.get(id) ?? initialVisit;
      if (visit.scroll === window.scrollY) return;
      const updated = { ...visit, scroll: window.scrollY };
      galleryVisits.current.set(id, updated);
      persistGalleryVisit(updated);
      latestGalleryPosition.current = updated;
    };
    window.addEventListener('scroll', trackScroll, { passive: true });
    return () => window.removeEventListener('scroll', trackScroll);
  }, [page, galleryPosition, filters]);
  useLayoutEffect(() => {
    const container = sidebar.current;
    const active = container?.querySelector<HTMLElement>('a[aria-current="page"]');
    if (!menu || !container || !active || !container.clientHeight) return;
    active.focus({ preventScroll: true });
    const viewport = container.getBoundingClientRect();
    const item = active.getBoundingClientRect();
    const stickyHeader = container.querySelector('.docs-directory-header')?.getBoundingClientRect();
    const scrollportTop = viewport.top + container.clientTop;
    const top = Math.max(scrollportTop, stickyHeader?.bottom ?? scrollportTop);
    const bottom = scrollportTop + container.clientHeight;
    if (item.bottom >= bottom) container.scrollTop += Math.ceil(item.bottom - bottom) + 1;
    else if (item.top <= top) container.scrollTop -= Math.ceil(top - item.top) + 1;
  }, [page, menu, locale]);
  useEffect(() => {
    const navigate = (event: HashChangeEvent) => {
      const next = readPage();
      if (next === 'motion-gallery' && readPage(new URL(event.oldURL).hash) === next) {
        window.scrollTo(0, 0);
      }
      if (next === 'overview') {
        const storedVisit = readGalleryVisit();
        const visit = storedVisit?.id
          ? (galleryVisits.current.get(storedVisit.id) ?? readPersistedGalleryVisit(storedVisit))
          : storedVisit;
        if (visit) {
          latestGalleryPosition.current = visit;
          setFilters(visit.filters);
        }
        setGalleryPosition(latestGalleryPosition.current);
      }
      setPage(next);
      setMenu(false);
    };
    const previousRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    window.addEventListener('hashchange', navigate);
    return () => {
      window.history.scrollRestoration = previousRestoration;
      window.removeEventListener('hashchange', navigate);
    };
  }, []);
  useLayoutEffect(() => {
    const root = document.documentElement;
    const changed = root.dataset.omTheme !== theme;
    let afterPaint = 0;
    let beforePaint = 0;
    if (changed) {
      root.dataset.omThemeSwitching = '';
      beforePaint = requestAnimationFrame(() => {
        afterPaint = requestAnimationFrame(() => { delete root.dataset.omThemeSwitching; });
      });
    }
    root.dataset.omTheme = theme;
    root.style.colorScheme = theme;
    try {
      localStorage.setItem('om-docs-theme', themePreference);
    } catch {
      // The current document still reflects the selected theme.
    }
    return () => {
      cancelAnimationFrame(beforePaint);
      cancelAnimationFrame(afterPaint);
      delete root.dataset.omThemeSwitching;
    };
  }, [theme, themePreference]);
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const sync = () => setSystemTheme(media.matches ? 'dark' : 'light');
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);
  useEffect(() => {
    if (!menu) return;
    const closeOutside = (event: Event) => {
      const target = event.target;
      if (target instanceof Node && !sidebar.current?.contains(target) && !menuToggle.current?.contains(target)) {
        setMenu(false);
      }
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
    };
  }, [menu]);
  useEffect(() => {
    if (!menu) return;
    const dismiss = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || event.key !== 'Escape') return;
      event.preventDefault();
      setMenu(false);
      menuToggle.current?.focus();
    };
    document.addEventListener('keydown', dismiss);
    return () => document.removeEventListener('keydown', dismiss);
  }, [menu]);
  const current = pages.find((item) => item.id === page)!;
  const component = componentIds.includes(page as ComponentId);
  const activeSection = page === 'overview' || component ? 'overview'
    : current.group === 'Patterns' ? 'patterns'
    : current.group === 'Foundations' ? 'tokens'
    : 'installation';
  const section = sections.find((item) => item.id === activeSection)!;
  const sectionLanding = page === section.id;
  useEffect(() => {
    document.title = `${t(current.title)} | Oddmash UI`;
  }, [current.title, t]);
  const searchItems = [...pages.map((item) => ({
    id: item.id,
    label: t(item.title),
    group: t(item.group),
    description: t(item.description),
    keywords: [item.id, item.title, item.group, item.description, ...componentSearchKeywords(item.id, t)],
    onSelect: () => {
      setMenu(false);
      if (page === item.id) main.current?.querySelector<HTMLElement>('h1')?.focus({ preventScroll: true });
      else {
        if (page === 'overview') rememberGallery();
        location.hash = `/${item.id}`;
      }
    },
  })), ...mobileGalleryItems.map(({ id, title, description }) => ({
    id,
    label: getMobileGalleryTitle(id, locale),
    group: t('Components'),
    description: t(description),
    keywords: [id, title, 'Mobile interactions', t('Mobile interactions')],
    onSelect: () => {
      if (page === 'overview') rememberGallery();
      location.assign(getMobileGalleryHref(id, locale));
    },
  }))];
  return (
    <div className="docs-app" data-gallery={page === 'overview' ? '' : undefined} style={{
      '--docs-header-control-width': docsShellTokens.headerControlWidth,
      '--docs-search-max-width': docsShellTokens.searchMaxWidth,
      '--docs-search-preferred-width': docsShellTokens.searchPreferredWidth,
      '--docs-search-compact-width': docsShellTokens.searchCompactWidth,
      '--gallery-preview-measure': docsShellTokens.galleryPreviewMeasure,
      '--docs-article-measure': docsShellTokens.docsArticleMeasure,
      '--docs-header-measure': docsShellTokens.docsHeaderMeasure,
      '--docs-inline-padding': docsShellTokens.docsInlinePadding,
      '--docs-body-size': docsShellTokens.docsBodySize,
      '--gallery-toolbar-search-measure': docsShellTokens.galleryToolbarSearchMeasure,
      '--docs-heading-copy-measure': docsShellTokens.docsHeadingCopyMeasure,
      '--docs-directory-measure': docsShellTokens.docsDirectoryMeasure,
      '--docs-menu-layer': docsShellTokens.docsMenuLayer,
      '--gallery-column-width': docsShellTokens.galleryColumnWidth,
      '--gallery-sample-height': docsShellTokens.gallerySampleHeight,
      '--gallery-sample-width': docsShellTokens.gallerySampleWidth,
      '--gallery-title-min': docsShellTokens.galleryTitleMin,
      '--gallery-title-max': docsShellTokens.galleryTitleMax,
      '--gallery-settle-duration': docsShellTokens.gallerySettleDuration,
      '--gallery-replay-backdrop-tint': docsShellTokens.galleryReplayBackdropTint,
      '--gallery-header-layer': docsShellTokens.galleryHeaderLayer,
      '--gallery-interactive-layer': docsShellTokens.galleryInteractiveLayer,
      '--gallery-intro-top-min': docsShellTokens.galleryIntroTopMin,
      '--gallery-intro-top-max': docsShellTokens.galleryIntroTopMax,
      '--gallery-intro-bottom-min': docsShellTokens.galleryIntroBottomMin,
      '--gallery-intro-bottom-max': docsShellTokens.galleryIntroBottomMax,
      '--gallery-selected-weight': docsShellTokens.gallerySelectedWeight,
      '--gallery-title-weight': docsShellTokens.galleryTitleWeight,
      '--gallery-title-line': docsShellTokens.galleryTitleLine,
      '--gallery-title-tracking': docsShellTokens.galleryTitleTracking,
      '--gallery-description-min': docsShellTokens.galleryDescriptionMin,
      '--gallery-description-max': docsShellTokens.galleryDescriptionMax,
      '--gallery-card-title': docsShellTokens.galleryCardTitle,
      '--gallery-link-underline-offset': docsShellTokens.galleryLinkUnderlineOffset,
    } as CSSProperties}>
      <a
        className="skip-link"
        href="#main-content"
        onClick={(event) => {
          event.preventDefault();
          main.current?.focus();
        }}
      >
        {t('Skip to content')}
      </a>
      <div className="docs-top" ref={docsTop} onClickCapture={(event) => {
        if (page !== 'overview') return;
        const link = (event.target as Element).closest('a[href^="#/"]');
        if (link) rememberGallery();
      }}>
        <header className="site-header docs-frame">
          <a
            className="wordmark"
            href="#/overview"
            aria-label={t('Oddmash UI home')}
          >
            <img className="brand-logo" src="./oddmash-logo.png" alt="" />
            <strong>Oddmash UI</strong>
          </a>
          <CommandPalette
            trigger={
              <Button variant="secondary" className="search-box docs-search-trigger" aria-keyshortcuts="Control+K Meta+K">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" focusable="false">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m16 16 4 4" />
                </svg>
                <span>{t('Search documentation')}</span>
                <Kbd>{/(Mac|iPhone|iPad)/.test(navigator.userAgent) ? '⌘ K' : 'Ctrl K'}</Kbd>
              </Button>
            }
            title={t('Search documentation')}
            description={t('Choose a documentation page')}
            searchLabel={t('Search documentation')}
            emptyLabel={t('No pages found.')}
            dismissLabel={t('Close search')}
            items={searchItems}
            theme={theme}
            shortcut
            onOpenChange={(open) => { if (open) setMenu(false); }}
          />
          <div className="header-actions">
            <span className="version-label">v{packageMinorVersion}</span>
            <Select
              className="locale-select"
              aria-label={t('Language')}
              value={locale}
              lang={locale}
              options={Object.entries(languages).map(([id, label]) => ({
                value: id,
                label,
                lang: id,
              }))}
              onValueChange={(value) => onLocale(value as Locale)}
            />
            <Select
              className="theme-select"
              aria-label={t('Theme')}
              value={themePreference}
              options={themeOptions.map(({ value, label }) => ({ value, label: t(label) }))}
              onValueChange={(value) => setThemePreference(value as ThemePreference)}
            />
            <IconButton
              ref={menuToggle}
              className="menu-toggle"
              variant="secondary"
              aria-expanded={menu}
              aria-controls="docs-sidebar"
              onClick={() => setMenu((open) => !open)}
              aria-label={t('Toggle navigation')}
              title={t('Documentation')}
            >
              <svg className="docs-menu-glyph" viewBox="0 0 20 20" fill="none" stroke="currentColor"
                strokeWidth="1.5" strokeLinecap="round" aria-hidden="true" focusable="false">
                <path d="M3.5 7h13" />
                <path d="M3.5 13h13" />
              </svg>
            </IconButton>
          </div>
          <PlatformLinks className="header-package-links" role="group" aria-label={t('Platform links')}>
            <PlatformLink platform="github" href={repositoryUrl} aria-label="GitHub" title="GitHub" />
            <PlatformLink platform="npm" href={npmPackageUrl} aria-label="npm" title="npm" />
          </PlatformLinks>
        </header>
        <nav className="docs-section-nav docs-frame" aria-label={t('Documentation sections')}>
          {sections.filter(({ id }) => id !== 'patterns').map(({ id, label }) => (
            <a
              key={id}
              href={`#/${id}`}
              aria-current={page === id ? 'page' : activeSection === id ? 'location' : undefined}
            >{t(label)}</a>
          ))}
        </nav>
        <aside
          ref={sidebar}
          id="docs-sidebar"
          className="sidebar docs-directory-popover"
          hidden={!menu}
        >
          {menu && <DocsDirectoryContent
            page={page}
            onClose={closeDirectory}
            onCurrentPage={() => {
              setMenu(false);
              main.current?.querySelector('h1')?.focus({ preventScroll: true });
            }}
          />}
        </aside>
      </div>
      <main
        id="main-content"
        tabIndex={-1}
        ref={main}
        onClickCapture={(event) => {
          if (page !== 'overview' || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          const link = (event.target as Element).closest<HTMLAnchorElement>('.gallery-link');
          if (link) rememberGallery(link.getAttribute('href') ?? '');
        }}
        className={
          page === 'overview' ? 'docs-main docs-frame overview' : `docs-main docs-frame detail ${sectionLanding ? 'section-landing' : 'section-article'}`
        }
      >
        {page !== 'overview' && !sectionLanding && <div className="breadcrumb">
          <a href={`#/${section.id}`}><span aria-hidden="true">← </span>{t(section.label)}</a>
          <span aria-hidden="true">/</span>
          <strong>{t(current.title)}</strong>
        </div>}
        <div key={page} className="route-content">
          {page === 'overview' ? (
            <ComponentGallery
              filters={filters}
              onFilters={updateGalleryFilters}
            />
          ) : (
            <>
              <header className="page-heading">
                <h1 id="page-title" tabIndex={-1}>
                  {t(page === 'tokens' ? 'Design tokens' : current.title)}
                </h1>
                <p>{t(current.description)}</p>
              </header>
              {component ? (
                <ComponentPage key={page} id={page as ComponentId} />
              ) : page === 'patterns' ? (
                <SectionDirectory section="Patterns" omit="patterns" />
              ) : page === 'colors' ? (
                <Colors theme={theme} />
              ) : page === 'typography' ? (
                <Typography />
              ) : page === 'tokens' ? (
                <>
                  <SectionDirectory section="Foundations" omit="tokens" />
                  <TokenExplorer />
                </>
              ) : page === 'mobile-interactions' ? (
                <MobileWorkspace />
              ) : page === 'motion-gallery' ? (
                <MotionGallery />
              ) : page === 'radius' ? (
                <RadiusLab />
              ) : page === 'timeline-filters' ? (
                <TimelineFilters />
              ) : page === 'interaction-pattern' ? (
                <div className="pattern-content">
                  <InteractionLab />
                  <section>
                    <h2>{t('Use the pattern')}</h2>
                    <p>
                      {t(
                        'Pair a keyboard-operable form with a separate, bounded event history. Keep the event list in chronological order and keep focus on the control the user is operating.',
                      )}
                    </p>
                    <p>
                      {t(
                        'Use a status message for a completed action. Keep routine focus and key events out of live regions so they do not interrupt screen reader announcements.',
                      )}
                    </p>
                    <p>
                      <a className="text-link" href="#/input">
                        Input <Arrow />
                      </a>
                      {' · '}
                      <a className="text-link" href="#/tabs">
                        Tabs <Arrow />
                      </a>
                    </p>
                  </section>
                </div>
              ) : (
                <Installation />
              )}
            </>
          )}
        </div>
        <footer className="site-footer">
          <span>
            <img className="footer-logo" src="./oddmash-logo.png" alt="" />
            Oddmash UI <span className="muted">· v{packageMinorVersion}</span>
          </span>
          <a href={`./reference/${locale}/${component ? page + "/" : ""}`}>{t("Component reference")} <Arrow /></a>
          <a href="https://github.com/Oddmash/oddmash-ui/blob/main/CONTRIBUTING.md">
            {t('Contribute to the system')} <Arrow />
          </a>
        </footer>
      </main>
    </div>
  );
};
const Root = () => {
  const [locale, setLocale] = useState<Locale>(readLocale);

  useLayoutEffect(() => {
    document.documentElement.lang = locale;
    const url = new URL(window.location.href);
    if (url.searchParams.has('lang') && Object.hasOwn(languages, url.searchParams.get('lang') ?? '')) {
      url.searchParams.delete('lang');
      window.history.replaceState(window.history.state, '', url);
    }
    try {
      localStorage.setItem('om-docs-locale', locale);
    } catch {
      return;
    }
  }, [locale]);

  return (
    <LocaleProvider locale={locale}>
      <App onLocale={setLocale} />
    </LocaleProvider>
  );
};

if (!CSS.supports('scrollbar-gutter', 'stable')) {
  const { body, documentElement } = document;
  documentElement.classList.add('docs-scrollbar-fallback');
  new MutationObserver(() => {
    const locked = body.hasAttribute('data-scroll-locked');
    if (locked && !documentElement.hasAttribute('data-docs-scroll-locked')) {
      const gutter = window.innerWidth - documentElement.clientWidth;
      documentElement.style.setProperty('--docs-fallback-gutter', `${gutter}px`);
    }
    documentElement.toggleAttribute('data-docs-scroll-locked', locked);
  }).observe(body, { attributeFilter: ['data-scroll-locked'] });
}

createRoot(document.getElementById('root')!).render(<Root />);
