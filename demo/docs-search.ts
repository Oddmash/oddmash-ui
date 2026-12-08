import type { CommandPaletteItem } from '@oddmash/ui';

const normalize = (value: string, locale: string) =>
  value.normalize('NFKC').toLocaleLowerCase(locale).replace(/[\s_./#-]+/g, ' ').trim();

export const matchesDocumentationQuery = (
  query: string,
  fields: readonly (string | undefined)[],
  locale: string,
) => {
  if (!query.trim()) return true;
  const normalizedQuery = normalize(query, locale);
  if (!normalizedQuery) return false;
  const searchable = fields.filter((value) => value !== undefined).map((value) => normalize(value, locale));
  return normalizedQuery.split(' ').every((term) => searchable.some((value) => value.includes(term)));
};

export const matchesDocumentationItem = (item: CommandPaletteItem, query: string, locale: string) =>
  matchesDocumentationQuery(query, [item.id, item.label, item.description, item.group, ...(item.keywords ?? [])], locale);

const searchAliases: Readonly<Partial<Record<string, readonly string[]>>> = {
  dialog: ['Modal dialog'],
  'adaptive-dialog': ['Modal dialog'],
  select: ['Dropdown', 'Combobox'],
  switch: ['Toggle switch'],
  'command-palette': ['Keyboard shortcuts'],
  'bottom-navigation': ['Tab bar'],
};

export const documentationAliases = (id: string, translate: (key: string) => string) =>
  (searchAliases[id] ?? []).flatMap((word) => [word, translate(word)]);
