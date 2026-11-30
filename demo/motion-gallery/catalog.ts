export type Recipe = {
  id: string;
  title: string;
  category: 'Feedback' | 'Micro-interactions' | 'Transitions' | 'Loading' | 'Gestures';
  description: string;
  accessibility: string;
  tags: readonly string[];
  modalities: readonly string[];
  parameter: { label: string; min: number; max: number; step: number; initial: number; unit: string };
};

export const recipes = [
  {
    id: 'copy-confirmation',
    title: 'Copy confirmation',
    category: 'Feedback',
    description: 'Acknowledge a copied value, and let the user retry if clipboard access fails.',
    accessibility: 'A persistent live region announces the result. The button keeps focus.',
    tags: ['clipboard', 'status'],
    modalities: ['keyboard', 'touch', 'pointer'],
    parameter: { label: 'Confirmation duration', min: 750, max: 3000, step: 250, initial: 1500, unit: 'ms' },
  },
  {
    id: 'hold-to-confirm',
    title: 'Hold to confirm',
    category: 'Micro-interactions',
    description: 'Require a deliberate hold before clearing a sample history.',
    accessibility: 'Use the confirmation button instead of holding. Releasing early or leaving the control cancels the hold.',
    tags: ['confirmation', 'cancellation'],
    modalities: ['keyboard', 'touch', 'pointer'],
    parameter: { label: 'Hold duration', min: 400, max: 1600, step: 100, initial: 800, unit: 'ms' },
  },
  {
    id: 'spring-switch',
    title: 'Spring switch',
    category: 'Micro-interactions',
    description: 'Show a reversible spring-like transition on a native checkbox switch.',
    accessibility: 'The switch updates immediately. Reduced motion removes the transition.',
    tags: ['switch', 'selection'],
    modalities: ['keyboard', 'touch', 'pointer'],
    parameter: { label: 'Transition duration', min: 120, max: 480, step: 20, initial: 240, unit: 'ms' },
  },
  {
    id: 'magnetic-button',
    title: 'Magnetic button',
    category: 'Micro-interactions',
    description: 'Move the button label slightly toward the mouse.',
    accessibility: 'Keyboard and touch activate the same button without pointer tracking.',
    tags: ['mouse', 'button'],
    modalities: ['keyboard', 'touch', 'pointer'],
    parameter: { label: 'Pointer displacement', min: 2, max: 10, step: 2, initial: 4, unit: 'px' },
  },
  {
    id: 'shared-layout-card',
    title: 'Shared layout card',
    category: 'Transitions',
    description: 'Keep a visual marker recognizable when a card expands.',
    accessibility: 'The detail button keeps focus and updates its expanded state immediately.',
    tags: ['card', 'disclosure'],
    modalities: ['keyboard', 'touch', 'pointer'],
    parameter: { label: 'Transition duration', min: 120, max: 480, step: 20, initial: 240, unit: 'ms' },
  },
  {
    id: 'segmented-indicator',
    title: 'Segmented indicator',
    category: 'Transitions',
    description: 'Move a single indicator between views.',
    accessibility: 'Arrow keys move focus and activation changes the selected view.',
    tags: ['segmented', 'selection'],
    modalities: ['keyboard', 'touch', 'pointer'],
    parameter: { label: 'Transition duration', min: 120, max: 480, step: 20, initial: 240, unit: 'ms' },
  },
  {
    id: 'expandable-toast-stack',
    title: 'Expandable toast stack',
    category: 'Feedback',
    description: 'Group multiple notifications in one stack.',
    accessibility: 'Hover or focus the stack to expand it and pause dismissal.',
    tags: ['toast', 'notifications'],
    modalities: ['keyboard', 'touch', 'pointer'],
    parameter: { label: 'Notification duration', min: 2000, max: 8000, step: 500, initial: 4500, unit: 'ms' },
  },
  {
    id: 'orbit-loading',
    title: 'Orbit loading',
    category: 'Loading',
    description: 'Show a finite loading animation after a deliberate request.',
    accessibility: 'The live region announces loading and completion with or without motion.',
    tags: ['spinner', 'async'],
    modalities: ['keyboard', 'touch', 'pointer'],
    parameter: { label: 'Loading duration', min: 500, max: 3000, step: 250, initial: 1250, unit: 'ms' },
  },
  {
    id: 'step-progress',
    title: 'Step progress',
    category: 'Loading',
    description: 'Show progress through three reversible steps.',
    accessibility: 'Native progress updates immediately while a decorative bar animates.',
    tags: ['progress', 'steps'],
    modalities: ['keyboard', 'touch', 'pointer'],
    parameter: { label: 'Transition duration', min: 120, max: 480, step: 20, initial: 240, unit: 'ms' },
  },
  {
    id: 'swipe-action',
    title: 'Swipe action',
    category: 'Gestures',
    description: 'Reveal an archive action with a horizontal swipe.',
    accessibility: 'The Mobile component also provides a button and supports Escape to close.',
    tags: ['swipe', 'mobile'],
    modalities: ['keyboard', 'touch', 'pointer'],
    parameter: { label: 'Action width', min: 96, max: 160, step: 8, initial: 112, unit: 'px' },
  },
  {
    id: 'drag-reorder',
    title: 'Drag to reorder',
    category: 'Gestures',
    description: 'Reorder a short task list by dragging its handles.',
    accessibility: 'Move buttons give a keyboard alternative and announce the new position.',
    tags: ['drag', 'reorder'],
    modalities: ['keyboard', 'touch', 'pointer'],
    parameter: { label: 'Transition duration', min: 120, max: 480, step: 20, initial: 240, unit: 'ms' },
  },
  {
    id: 'elastic-drag',
    title: 'Elastic drag',
    category: 'Gestures',
    description: 'Explore resistance and return in a horizontal drag.',
    accessibility: 'Arrow keys provide a keyboard alternative. Reduced motion keeps the control static.',
    tags: ['drag', 'physics'],
    modalities: ['keyboard', 'touch', 'pointer'],
    parameter: { label: 'Transition duration', min: 120, max: 480, step: 20, initial: 240, unit: 'ms' },
  },
] as const satisfies readonly Recipe[];

export type RecipeId = (typeof recipes)[number]['id'];
export const recipeSourceFiles = (id: string) => [
  [`${id}.tsx`, 'tsx'],
  ['recipes.scss', 'scss'],
  ['recipe-props.ts', 'ts'],
  ['gallery-tokens.json', 'json'],
] as const;
export const recipeDocumentPath = (locale: string, id: string) =>
  `recipes/${locale === 'en' ? '' : locale + '/'}${id}.md`;
export const galleryTitle = 'Motion Gallery';
export const galleryDescription = 'Explore interaction recipes and copy the same source used in the preview.';
