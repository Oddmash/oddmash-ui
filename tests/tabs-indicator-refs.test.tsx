import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { expect, it } from 'vitest';
import { Tabs, TabsList, TabsTrigger } from '../src/tabs';

it('forwards the current tab list element with or without the sliding indicator', () => {
  const ref = createRef<HTMLDivElement>();
  const renderList = (slide: boolean, section: boolean) => (
    <Tabs defaultValue="activity">
      <TabsList aria-label="Project" indicatorMotion={slide ? 'slide' : undefined} ref={ref} asChild>
        {section
          ? <section><TabsTrigger value="activity">Activity</TabsTrigger></section>
          : <div><TabsTrigger value="activity">Activity</TabsTrigger></div>}
      </TabsList>
    </Tabs>
  );
  const { rerender } = render(renderList(false, false));
  expect(ref.current).toBe(screen.getByRole('tablist', { name: 'Project' }));
  const previous = ref.current;
  rerender(renderList(true, true));
  expect(ref.current).not.toBe(previous);
  expect(ref.current).toBe(screen.getByRole('tablist', { name: 'Project' }));
  expect(ref.current?.tagName).toBe('SECTION');
});
