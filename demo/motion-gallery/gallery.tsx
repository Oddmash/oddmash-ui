import { Button, ClipboardButton, Input, Select, Switch } from '@oddmash/ui';
import { Component, lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { packageVersion } from '../package-links';
import { useLocale } from '../locale';
import { Code } from '../examples';
import { recipeDocumentPath, recipes, recipeSourceFiles, type Recipe } from './catalog';
import type { RecipeProps } from './recipe-props';
import galleryTokens from './gallery-tokens.json';
import './gallery.scss';

const views = import.meta.glob<{ default: React.ComponentType<RecipeProps> }>(['./*.tsx', '!./gallery.tsx']);
const raw = import.meta.glob<string>(['./*.tsx', '!./gallery.tsx', './recipes.scss', './recipe-props.ts', './gallery-tokens.json'], {
  query: '?raw',
  import: 'default',
});
const previews = Object.fromEntries(recipes.map(recipe => [recipe.id, lazy(views[`./${recipe.id}.tsx`])]));
const categories = [...new Set(recipes.map(recipe => recipe.category))];
const galleryShapes: Record<string, 'wide' | 'tall'> = {
  'segmented-indicator': 'wide',
  'step-progress': 'wide',
  'swipe-action': 'wide',
  'drag-reorder': 'tall',
};

class PreviewBoundary extends Component<{ children: ReactNode; message: string }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? <p role="alert">{this.props.message}</p> : this.props.children;
  }
}

function RecipeStage({ recipe }: { recipe: Recipe }) {
  const { locale, t } = useLocale();
  const [value, setValue] = useState(recipe.parameter.initial);
  const [revision, setRevision] = useState(0);
  const [parameterInvalid, setParameterInvalid] = useState(false);
  const [copyStatus, setCopyStatus] = useState<{ attempt: number; text: string } | null>(null);
  const [sources, setSources] = useState<Record<string, string | null>>({});
  const title = useRef<HTMLHeadingElement>(null);
  const activeAttempt = useRef(0);
  const Preview = previews[recipe.id];
  const { min, max, step, unit } = recipe.parameter;

  useLayoutEffect(() => {
    title.current?.focus();
    return () => { activeAttempt.current++; };
  }, []);

  useEffect(() => {
    let active = true;
    for (const [file] of recipeSourceFiles(recipe.id)) {
      const setSource = (source: string | null) => {
        if (active) setSources(previous => ({ ...previous, [file]: source }));
      };
      void raw[`./${file}`]().then(setSource, () => setSource(null));
    }
    return () => { active = false; };
  }, [recipe.id]);

  async function copySource(source: string) {
    const attempt = ++activeAttempt.current;
    setCopyStatus(null);
    try {
      await navigator.clipboard.writeText(source);
      if (attempt === activeAttempt.current) setCopyStatus({ attempt, text: 'Source copied' });
    } catch {
      if (attempt === activeAttempt.current) setCopyStatus({ attempt, text: 'Could not copy. Try again.' });
    }
  }

  return (
    <section className="gallery-stage" aria-labelledby="recipe-title">
      <h2 ref={title} tabIndex={-1} id="recipe-title">{t(recipe.title)}</h2>
      <p>{t(recipe.description)}</p>
      <p className="muted">{t('Experimental')} · {t(recipe.accessibility)}</p>
      <div className="gallery-controls">
        <label>
          {t(recipe.parameter.label)} ({unit})
          <Input
            type="number"
            min={min}
            max={max}
            step={step}
            required
            aria-invalid={parameterInvalid || undefined}
            aria-describedby={parameterInvalid ? 'recipe-parameter-error' : undefined}
            defaultValue={recipe.parameter.initial}
            key={revision}
            onChange={event => {
              const next = event.currentTarget.valueAsNumber;
              const valid = event.currentTarget.validity.valid && Number.isFinite(next);
              setParameterInvalid(!valid);
              if (valid) setValue(next);
            }}
          />
        </label>
        <Button variant="secondary" onClick={() => {
          setValue(recipe.parameter.initial);
          setParameterInvalid(false);
          setRevision(previous => previous + 1);
        }}>{t('Reset demo')}</Button>
      </div>
      <div role="status">
        {parameterInvalid && <p id="recipe-parameter-error">{t('Enter a value from {min} to {max} {unit} in increments of {step}.')
          .replace('{min}', String(min)).replace('{max}', String(max)).replace('{unit}', unit).replace('{step}', String(step))}</p>}
      </div>
      <div className="gallery-preview">
        <PreviewBoundary message={t('Preview unavailable. Reload or choose another recipe.')}>
          <Suspense fallback={<p role="status">{t('Loading preview')}</p>}>
            <Preview key={revision} value={value} t={t} />
          </Suspense>
        </PreviewBoundary>
      </div>
      <div className="gallery-controls gallery-source">
        {recipeSourceFiles(recipe.id).map(([file]) => (
          <Button key={file} variant="secondary" disabled={typeof sources[file] !== 'string'}
            onClick={() => { if (typeof sources[file] === 'string') void copySource(sources[file]); }}>
            {t('Copy source')} <code>{file}</code>
          </Button>
        ))}
      </div>
      <p>
        <code>react@18/19</code> · <code>@oddmash/ui@{packageVersion}</code> · <code>sass</code>
        {recipe.id === 'swipe-action' && <> · <code>@oddmash/ui</code></>}
      </p>
      <p><a href={`./${recipeDocumentPath(locale, recipe.id)}`}>{t('Run this recipe in your project')}</a></p>
      <span role="status">
        {copyStatus && <span key={copyStatus.attempt}>{t(copyStatus.text)}</span>}
        {Object.values(sources).includes(null) && <span>{t('Source unavailable. Reload to try again.')}</span>}
      </span>
    </section>
  );
}

const PreviewReady = ({ onReady, children }: { onReady: () => void; children: ReactNode }) => {
  useLayoutEffect(onReady, [onReady]);
  return <>{children}</>;
};

const GalleryIndexPreview = ({ recipe, activated }: { recipe: Recipe; activated: boolean }) => {
  const { t } = useLocale();
  const element = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => { if (activated) setVisible(true); }, [activated]);
  const onReady = useCallback(() => {
    setReady(true);
    if (document.activeElement === element.current) {
      element.current?.querySelector<HTMLElement>('button:not([disabled]), input:not([disabled]), a[href], select, textarea, [tabindex="0"]')?.focus();
    }
  }, []);
  useEffect(() => {
    const node = element.current;
    if (!node) return;
    if (!('IntersectionObserver' in window)) { setVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect(); }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  const Preview = previews[recipe.id];
  return <div ref={element} className="gallery-index-preview" data-recipe-preview={recipe.id} tabIndex={ready ? -1 : 0} role="group" aria-label={t(recipe.title)} onFocus={() => setVisible(true)}>
    {(visible || activated) && <PreviewBoundary message={t('Preview unavailable. Reload or choose another recipe.')}>
      <Suspense fallback={<p role="status">{t('Loading preview')}</p>}>
        <PreviewReady onReady={onReady}><Preview value={recipe.parameter.initial} t={t} /></PreviewReady>
      </Suspense>
    </PreviewBoundary>}
  </div>;
};

function readRecipe() {
  return recipes.find(recipe => location.hash === `#/motion-gallery/${recipe.id}`);
}

const foldExample = `import { Switch } from '@oddmash/ui/switch';
import { ClipboardButton } from '@oddmash/ui/clipboard-button';
import '@oddmash/ui/styles.css';

export const ProjectControls = () => (
  <section data-om-motion="fold">
    <label><Switch /> Capture interactions</label>
    <ClipboardButton text="project/interaction-log" />
  </section>
);`;

const FoldShowcase = ({ t }: { t: (label: string) => string }) => (
  <section className="gallery-fold" aria-labelledby="fold-title">
    <h2 id="fold-title">Oddmash Fold</h2>
    <p>{t('Feel a switch press and settle. Copy a path to see the confirmation only after the write succeeds.')}</p>
    <div className="gallery-fold-stages" data-om-motion="fold">
      <div className="gallery-fold-stage">
        <div className="gallery-fold-control">
          <label className="example-choice"><Switch /> {t('Capture interactions')}</label>
        </div>
        <a href="#/switch">Switch</a>
      </div>
      <div className="gallery-fold-stage">
        <div className="gallery-fold-control">
          <ClipboardButton text="project/interaction-log" labels={{
            idle: t('Copy path'),
            pending: t('Copying path'),
            copied: t('Copied'),
            error: t('Could not copy. Try again.'),
          }} />
        </div>
        <a href="#/clipboard-button">ClipboardButton</a>
      </div>
    </div>
    <details className="gallery-fold-guide">
      <summary>{t('Use Fold in your project')}</summary>
      <p>{t('Import the package stylesheet once and add data-om-motion="fold" to the controls or their shared parent. Version 0.12.0 does not include Fold.')}</p>
      <p>{t('Reduced motion and a nested data-om-motion="none" scope keep the visual states and skip movement. A custom ClipboardButton child supplies its own icon.')}</p>
      <Code label="ProjectControls.tsx">{foldExample}</Code>
    </details>
  </section>
);

export function MotionGallery() {
  const { t } = useLocale();
  const [selected, setSelected] = useState(readRecipe);
  const [query, setQuery] = useState('');
  const [focusedRecipe, setFocusedRecipe] = useState('');
  const [category, setCategory] = useState('');
  useEffect(() => {
    const onHash = () => setSelected(readRecipe());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const search = query.trim().toLocaleLowerCase();
  const filtered = recipes.filter(recipe => (
    (!category || recipe.category === category) &&
    [t(recipe.title), t(recipe.description), t(recipe.category), ...recipe.tags, ...recipe.modalities]
      .some(text => text.toLocaleLowerCase().includes(search))
  ));

  return (
    <div className="motion-gallery" style={{ '--gallery-column-min': galleryTokens.columnMinimum, '--showcase-min': galleryTokens.previewMinimum } as CSSProperties}>
      {!selected && <FoldShowcase t={t} />}
      <div className="gallery-controls">
        <label>
          {t('Find a recipe')}
          <Input type="search" value={query} onChange={event => setQuery(event.currentTarget.value)} />
        </label>
        <Select
          aria-label={t('Recipe category')}
          value={category}
          onValueChange={setCategory}
          options={[{ value: '', label: t('All categories') }, ...categories.map(value => ({ value, label: t(value) }))]}
        />
      </div>
      <div className={selected ? undefined : 'gallery-tile-container'}>
        <ul className={selected ? 'gallery-list' : 'gallery-list gallery-tiles'}>
          {filtered.map(recipe => (
            <li key={recipe.id} data-gallery-shape={selected ? undefined : galleryShapes[recipe.id]} onFocusCapture={() => setFocusedRecipe(recipe.id)}>
              <a href={`#/motion-gallery/${recipe.id}`} aria-current={selected?.id === recipe.id ? 'location' : undefined}>
                {t(recipe.title)} <span aria-hidden="true">↗</span>
              </a>
              {!selected && <GalleryIndexPreview recipe={recipe} activated={focusedRecipe === recipe.id} />}
            </li>
          ))}
        </ul>
      </div>
      {!filtered.length && <p role="status">{t('No matching recipes')}</p>}
      {selected
        ? <RecipeStage key={selected.id} recipe={selected} />
        : <p>{t('Select a recipe to open its preview and source code.')}</p>}
    </div>
  );
}
