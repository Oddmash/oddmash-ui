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

it('keeps hover passive and pauses only the requested live preview', () => {
  vi.useFakeTimers();
  const { container, getByRole } = renderGallery();
  const checkbox = container.querySelector('[data-preview="checkbox"]')!;
  const input = container.querySelector('[data-preview="input"]')!;

  expect(checkbox).toHaveAttribute('data-live-step', '0');
  fireEvent.pointerEnter(checkbox);
  act(() => vi.advanceTimersByTime(previewTokens.galleryStepDurations[0]));
  expect(checkbox).toHaveAttribute('data-live-step', '1');
  fireEvent.click(getByRole('button', { name: 'Pause Checkbox preview' }));
  act(() => vi.advanceTimersByTime(previewTokens.galleryStepDurations[1]));
  expect(checkbox).toHaveAttribute('data-live-step', '1');
  expect(input).toHaveAttribute('data-live-step', '2');
  fireEvent.click(getByRole('button', { name: 'Resume Checkbox preview' }));
  act(() => vi.advanceTimersByTime(previewTokens.galleryStepDurations[1]));
  expect(checkbox).toHaveAttribute('data-live-step', '2');
});

it('keeps interactive controls available with reduced motion', () => {
  const { container, getByRole } = renderGallery(true);
  expect(getByRole('button', { name: 'Input preview paused by reduced motion' })).toBeDisabled();
  expect(container.querySelector('[data-preview="input"]')).toHaveAttribute('data-live-step', '0');
  expect(getByRole('textbox', { name: 'Project name' })).toBeEnabled();
});

it('runs the project action on the first click with no gate', () => {
  const { getByRole, container } = renderGallery();
  const stage = container.querySelector('[data-preview="button"]')!;
  const button = getByRole('button', { name: 'Create project' });
  expect(button).toHaveAttribute('aria-busy', 'false');
  expect(stage.querySelector('.gallery-live-toggle')).toBeNull();
  expect(stage.querySelector('.gallery-motion-toggle')).toBeNull();
  fireEvent.click(button);
  expect(button).toHaveAttribute('aria-busy', 'true');
});

it('keeps a legacy session pause until the selected animated card is resumed', () => {
  sessionStorage.setItem('om-docs-previews-paused', 'true');
  const { container, getByRole } = renderGallery();
  const checkbox = container.querySelector('[data-preview="checkbox"]');
  const input = container.querySelector('[data-preview="input"]');
  expect(checkbox).toHaveAttribute('data-mode', 'paused');
  expect(input).toHaveAttribute('data-mode', 'paused');
  fireEvent.click(getByRole('button', { name: 'Resume Checkbox preview' }));
  expect(checkbox).toHaveAttribute('data-mode', 'loop');
  expect(input).toHaveAttribute('data-mode', 'paused');
});

it('recovers from malformed per-card preferences', () => {
  sessionStorage.setItem('om-docs-paused-gallery-previews', 'not json');
  const { getByRole } = renderGallery();
  expect(getByRole('button', { name: 'Pause Input preview' })).toBeEnabled();
});

it('keeps the real control and its focus when hiding and restoring the document', () => {
  const { getByRole } = renderGallery();
  const button = getByRole('button', { name: 'Create project' });
  act(() => button.focus());
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
  fireEvent(document, new Event('visibilitychange'));
  expect(button).toHaveFocus();
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
  fireEvent(document, new Event('visibilitychange'));
  expect(button).toHaveFocus();
  expect(button).toHaveAttribute('aria-busy', 'false');
});
