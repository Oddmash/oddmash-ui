import { expect, it } from 'vitest';
import * as ui from '../src';
import { componentIds, details, getGuideExampleImports } from '../demo/content';

it('uses package exports for every guide import and imports package JSX used by its snippet', () => {
  for (const id of componentIds) {
    const imports = getGuideExampleImports(id).split(',').map((name) => name.trim());
    const packageComponents = [...details[id].code.matchAll(/<([A-Z]\w*)\b(?=[\s/>])/g)]
      .map(([, name]) => name)
      .filter((name) => Object.hasOwn(ui, name));

    expect(imports.filter((name) => !Object.hasOwn(ui, name)), `${id} has unknown exports`).toEqual([]);
    expect(packageComponents.filter((name) => !imports.includes(name)), `${id} is missing package imports`).toEqual([]);
  }
});
