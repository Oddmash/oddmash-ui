import { useEffect, useState } from 'react';
import type { ComponentId } from './content';
import type { MobileGalleryId } from './gallery-mobile-examples';
import previewTokens from './preview-tokens.json';

export type PreviewId = Exclude<ComponentId, 'date-picker' | 'date-range-picker' | 'date-select'> | MobileGalleryId;

export const useGalleryReplayStep = (running: boolean) => {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setStep(next => (next + 1) % previewTokens.galleryStepDurations.length),
      previewTokens.galleryStepDurations[step]);
    return () => window.clearTimeout(timer);
  }, [running, step]);

  return step;
};
