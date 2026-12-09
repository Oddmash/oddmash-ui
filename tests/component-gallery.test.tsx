import { act, fireEvent, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ComponentGallery } from '../demo/component-gallery';
import previewTokens from '../demo/preview-tokens.json';

afterEach(() => {
  sessionStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

const renderGallery = (reducedMotion = false) => {
  vi.stubGlobal('matchMedia', vi.fn(() => ({
    matches: reducedMotion,
    addEventListener() {},
    removeEventListener() {},
  })));
  vi.stubGlobal('IntersectionObserver', class {
    constructor(private callback: IntersectionObserverCallback) {}
    observe(target: Element) {
      this.callback([{ target, isIntersecting: true } as IntersectionObserverEntry], this as unknown as IntersectionObserver);
    }
    disconnect() {}
  });
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
  return render(<ComponentGallery filters={{ category: 'forms' }} onFilters={() => {}} />);
};

it('renders the selected category without a duplicate gallery search', () => {
  const { container, getByRole } = renderGallery();
  expect(getByRole('button', { name: 'Inputs' })).toHaveAttribute('aria-pressed', 'true');
  expect(container.querySelector('.gallery-tools input[type="search"]')).toBeNull();
  expect(container.querySelector('[data-preview="checkbox"]')).toBeInTheDocument();
  expect(container.querySelector('[data-preview="avatar"]')).not.toBeInTheDocument();
});

it('keeps hover passive and freezes just the chosen frame until resumed', () => {
  vi.useFakeTimers();
  const { container, getByRole } = renderGallery();
  const buttonStage = container.querySelector('[data-preview="button"]')!;
  const inputStage = container.querySelector('[data-preview="input"]')!;
  const step = (stage: Element) => stage.querySelector('.gallery-replay-frame')?.getAttribute('data-step');

  expect(step(buttonStage)).toBe('0');
  fireEvent.pointerEnter(buttonStage);
  act(() => vi.advanceTimersByTime(previewTokens.galleryStepDurations[0]));
  expect(step(buttonStage)).toBe('1');

  fireEvent.click(getByRole('button', { name: 'Pause Button preview' }));
  act(() => vi.advanceTimersByTime(previewTokens.galleryStepDurations[1]));
  expect(step(buttonStage)).toBe('1');
  expect(inputStage).toHaveAttribute('data-live-step', '2');

  fireEvent.click(getByRole('button', { name: 'Resume Button preview' }));
  expect(step(buttonStage)).toBe('1');
  act(() => vi.advanceTimersByTime(previewTokens.galleryStepDurations[1]));
  expect(step(buttonStage)).toBe('2');
});

it('does not start previews when reduced motion is enabled', () => {
  const { container, getByRole } = renderGallery(true);
  expect(getByRole('button', { name: 'Button preview paused by reduced motion' })).toBeDisabled();
  expect(container.querySelector('[data-preview="button"] .gallery-replay-frame')).not.toBeInTheDocument();
});

it('reveals the working example without activating the simulated control', () => {
  const { getByRole, container } = renderGallery();
  const stage = container.querySelector('[data-preview="button"]')!;
  fireEvent.click(getByRole('button', { name: 'Try it — Button' }));
  expect(stage).toHaveAttribute('data-mode', 'interactive');
  expect(stage.querySelector('[data-gallery-stage]')).toHaveFocus();
  expect(getByRole('button', { name: 'Create project' })).toHaveAttribute('aria-busy', 'false');
});

it('keeps a legacy session pause until the selected card is resumed', () => {
  sessionStorage.setItem('om-docs-previews-paused', 'true');
  const { container, getByRole } = renderGallery();
  const button = container.querySelector('[data-preview="button"]');
  const input = container.querySelector('[data-preview="input"]');
  expect(button).toHaveAttribute('data-mode', 'paused');
  expect(input).toHaveAttribute('data-mode', 'paused');
  fireEvent.click(getByRole('button', { name: 'Resume Button preview' }));
  expect(button).toHaveAttribute('data-mode', 'loop');
  expect(input).toHaveAttribute('data-mode', 'paused');
});

it('recovers from malformed per-card preferences', () => {
  sessionStorage.setItem('om-docs-paused-gallery-previews', 'not json');
  const { getByRole } = renderGallery();
  expect(getByRole('button', { name: 'Pause Button preview' })).toBeEnabled();
});

it('keeps focus on the live entry when hiding and restoring the document', () => {
  const { container, getByRole } = renderGallery();
  const stage = container.querySelector('[data-preview="button"]')!;
  const replay = () => stage.querySelector('.gallery-replay-frame');
  const tryButton = getByRole('button', { name: 'Try it — Button' });
  act(() => tryButton.focus());
  expect(tryButton).toHaveFocus();

  vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
  fireEvent(document, new Event('visibilitychange'));
  expect(replay()).not.toBeInTheDocument();
  expect(tryButton).toHaveFocus();

  vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
  fireEvent(document, new Event('visibilitychange'));
  expect(tryButton).toHaveFocus();
  fireEvent.click(tryButton);
  expect(stage.querySelector('[data-gallery-stage]')).toHaveFocus();
  expect(getByRole('button', { name: 'Create project' })).toHaveAttribute('aria-busy', 'false');
});
