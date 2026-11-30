import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { Progress } from '../src';

it('exposes a labelled determinate progressbar', () => {
  render(<Progress aria-label="Exporting events" value={65} max={100} />);
  const bar = screen.getByRole('progressbar', { name: 'Exporting events' }) as HTMLProgressElement;
  expect(bar.value).toBe(65);
  expect(bar.max).toBe(100);
  expect(bar).toHaveClass('om-progress');
});

it('omits value for an indeterminate progressbar', () => {
  render(<Progress aria-label="Preparing export" />);
  const bar = screen.getByRole('progressbar', { name: 'Preparing export' });
  expect(bar).not.toHaveAttribute('value');
});

it('forwards the ref and the remaining attributes', () => {
  const ref = { current: null as HTMLProgressElement | null };
  render(<Progress ref={ref} data-testid="progress" aria-label="Upload" value={10} max={20} />);
  expect(ref.current).toBe(screen.getByTestId('progress'));
  expect(ref.current).toHaveAttribute('max', '20');
});

it('cleans up the painted fraction when motion is disabled without replacing the native element', async () => {
  const ref = { current: null as HTMLProgressElement | null };
  const { rerender } = render(<Progress ref={ref} value={10} max={20} data-om-progress-motion />);
  const bar = ref.current!;
  expect(bar.style.getPropertyValue('--om-progress-fill')).toBe('50%');

  rerender(<Progress ref={ref} value={10} max={20} data-om-progress-motion={false} />);
  expect(ref.current).toBe(bar);
  expect(bar).not.toHaveAttribute('data-om-progress-motion-ready');
  bar.value = 5;
  await Promise.resolve();
  expect(bar.position).toBe(0.25);
  expect(bar.style.getPropertyValue('--om-progress-fill')).toBe('');
});
