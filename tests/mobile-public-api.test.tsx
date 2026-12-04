// @vitest-environment node
import { renderToString } from 'react-dom/server';
import { expect, it } from 'vitest';
import { ActionSheet, AdaptiveDialog, BottomNavigation, BottomSheet, PullToRefresh, SwipeAction } from '../src';

it('renders all six Mobile primitives through the UI root without browser globals', () => {
  expect(typeof window).toBe('undefined');
  expect(typeof document).toBe('undefined');
  const html = renderToString(<>
    <BottomSheet title="Filters" open={false}>Filter options</BottomSheet>
    <AdaptiveDialog title="Edit profile" open={false}>Profile form</AdaptiveDialog>
    <SwipeAction actions={<button type="button">Archive</button>}>Message</SwipeAction>
    <PullToRefresh onRefresh={() => {}}>List</PullToRefresh>
    <ActionSheet title="Actions" actions={[{ id: 'share', label: 'Share' }]} onSelect={() => {}} />
    <BottomNavigation label="Navigation" activeId="home" items={[{ id: 'home', href: '#home', label: 'Home' }]} />
  </>);
  for (const selector of ['om-sheet', 'om-overlay', 'om-swipe', 'om-refresh', 'om-action-sheet', 'om-bottom-nav']) {
    expect(html).toContain(selector);
  }
  expect(html).toContain('aria-current="page"');
});
