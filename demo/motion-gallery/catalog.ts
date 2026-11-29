export type Recipe = {
  id: string;
  title: string;
  category: 'Feedback' | 'Micro-interactions';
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
] as const satisfies readonly Recipe[];

export type RecipeId = (typeof recipes)[number]['id'];
export const recipeDocumentPath = (locale: string, id: string) =>
  `recipes/${locale === 'en' ? '' : locale + '/'}${id}.md`;
export const galleryTitle = 'Motion Gallery';
export const galleryDescription = 'Explore interaction recipes and copy the same source used in the preview.';
