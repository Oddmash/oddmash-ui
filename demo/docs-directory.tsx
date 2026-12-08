import { useState, type MouseEvent } from 'react';
import { IconButton, Input } from '@oddmash/ui';
import { pages, type PageId } from './content';
import { useLocale } from './locale';

const groups = [...new Set(pages.map(({ group }) => group))].map((group) => ({
  group,
  entries: pages.filter((page) => page.group === group),
}));

export const matchesDirectoryQuery = (query: string, terms: readonly string[], locale: string) => {
  const normalize = (text: string) => text.normalize('NFKC').toLocaleLowerCase(locale);
  const index = normalize(terms.join(' '));
  return normalize(query).trim().split(/\s+/).every((word) => index.includes(word));
};

export const revealDirectoryLink = (panel: HTMLElement, link: HTMLAnchorElement) => {
  const viewport = panel.getBoundingClientRect();
  const item = link.getBoundingClientRect();
  const stickyHeader = panel.querySelector('.docs-directory-header')?.getBoundingClientRect();
  const scrollportTop = viewport.top + panel.clientTop;
  const top = Math.max(scrollportTop, stickyHeader?.bottom ?? scrollportTop);
  const bottom = scrollportTop + panel.clientHeight;
  if (item.bottom >= bottom) panel.scrollTop += Math.ceil(item.bottom - bottom) + 1;
  else if (item.top <= top) panel.scrollTop -= Math.ceil(top - item.top) + 1;
};

export const DocsDirectoryContent = ({
  page,
  onClose,
  onCurrentPage,
}: {
  page: PageId;
  onClose: () => void;
  onCurrentPage: () => void;
}) => {
  const { locale, t } = useLocale();
  const [query, setQuery] = useState('');
  const filtered = groups.map(({ group, entries }) => ({
    group,
    entries: entries.filter(({ id, title, description }) =>
      matchesDirectoryQuery(query, [id, id.replaceAll('-', ' '), title, t(title), t(group), t(description)], locale),
    ),
  })).filter(({ entries }) => entries.length > 0);

  const selectCurrentPage = (event: MouseEvent<HTMLAnchorElement>, id: PageId) => {
    if (id !== page || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (location.hash === `#/${id}`) event.preventDefault();
    onCurrentPage();
  };

  return (
    <>
      <div className="docs-directory-header">
        <div className="docs-directory-title">
          <h2>{t('Browse documentation')}</h2>
          <IconButton size="sm" variant="ghost" aria-label={t('Close navigation')} onClick={onClose}>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true" focusable="false">
              <path d="m4 4 8 8m0-8-8 8" />
            </svg>
          </IconButton>
        </div>
        <Input
          type="search"
          aria-label={t('Filter documentation pages')}
          placeholder={t('Filter documentation pages')}
          value={query}
          onChange={(event) => {
            const panel = event.currentTarget.closest('aside');
            if (panel) panel.scrollTop = 0;
            setQuery(event.target.value);
          }}
        />
      </div>
      <nav className="docs-directory-links" aria-label={t('Documentation')}>
        {filtered.map(({ group, entries }) => (
          <div className="docs-directory-group" key={group}>
            <h3>{t(group)}</h3>
            <ul role="list">
              {entries.map(({ id, title }) => (
                <li key={id}>
                  <a href={`#/${id}`} aria-current={page === id ? 'page' : undefined}
                    onClick={(event) => selectCurrentPage(event, id)}>
                    <span>{t(title)}</span>
                    {page === id && <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true" focusable="false">
                      <path d="m3 8 3 3 7-7" />
                    </svg>}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <p className="docs-directory-status" role="status">{filtered.length === 0 ? t('No pages found.') : ''}</p>
      </nav>
    </>
  );
};
