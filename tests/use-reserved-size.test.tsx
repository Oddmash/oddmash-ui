import { act, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useReservedSize } from '../src/use-reserved-size';

function Fixture({ pending, layoutKey = 'desktop' }: { pending: boolean; layoutKey?: string }) {
  const { ref, minBlockSize } = useReservedSize<HTMLDivElement>({ pending, layoutKey, fallbackBlockSize: 80 });
  return <div data-testid="frame" style={{ minBlockSize }}><div ref={ref} /></div>;
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('reserves only a previously measured height and returns to intrinsic layout afterward', () => {
  let width = 300;
  let height = 180;
  let notify: ResizeObserverCallback | undefined;
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(() => width);
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(() => height);
  vi.stubGlobal('ResizeObserver', class {
    constructor(callback: ResizeObserverCallback) { notify = callback; }
    observe() {}
    disconnect() {}
  });
  const reportSize = () => act(() => notify?.([], {} as ResizeObserver));

  const { rerender } = render(<Fixture pending />);
  const frame = screen.getByTestId('frame');
  expect(frame.style.minBlockSize).toBe('80px');
  rerender(<Fixture pending={false} />);
  expect(frame.style.minBlockSize).toBe('');
  height = 32;
  rerender(<Fixture pending />);
  expect(frame.style.minBlockSize).toBe('180px');

  width = 250;
  reportSize();
  expect(frame.style.minBlockSize).toBe('80px');

  height = 220;
  rerender(<Fixture pending={false} />);
  rerender(<Fixture pending layoutKey="narrow" />);
  expect(frame.style.minBlockSize).toBe('80px');
});
