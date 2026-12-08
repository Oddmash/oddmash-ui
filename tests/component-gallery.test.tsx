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
  return render(<ComponentGallery filters={{ query: '', category: 'forms' }} onFilters={() => {}} />);
};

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
  expect(step(inputStage)).toBe('2');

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
