import { useEffect, useLayoutEffect, useState } from 'react';

type Box = { inlineSize: number; blockSize: number };
type Snapshot = Box & { element: HTMLElement; layoutKey: string | number | undefined };

export type ReservedSizeOptions = {
  pending: boolean;
  fallbackBlockSize?: number | string;
  layoutKey?: string | number;
};

const useClientLayoutEffect = typeof document === 'undefined' ? useEffect : useLayoutEffect;

export function useReservedSize<T extends HTMLElement = HTMLElement>({
  pending,
  fallbackBlockSize,
  layoutKey,
}: ReservedSizeOptions) {
  const [element, ref] = useState<T | null>(null);
  const [inlineSize, setInlineSize] = useState<number>();
  const [snapshot, setSnapshot] = useState<Snapshot>();

  useClientLayoutEffect(() => {
    const view = element?.ownerDocument.defaultView;
    if (!element || !view) return;
    const read = () => {
      const vertical = /^(vertical|sideways)/.test(view.getComputedStyle(element).writingMode);
      const next = {
        inlineSize: vertical ? element.offsetHeight : element.offsetWidth,
        blockSize: vertical ? element.offsetWidth : element.offsetHeight,
      };
      if (next.inlineSize <= 0) return;
      setInlineSize(next.inlineSize);
      if (!pending && next.blockSize > 0) {
        setSnapshot(previous => previous?.element === element && previous.layoutKey === layoutKey &&
          previous.inlineSize === next.inlineSize && previous.blockSize === next.blockSize
          ? previous : { ...next, element, layoutKey });
      }
    };
    read();
    if (!view.ResizeObserver) {
      view.addEventListener('resize', read);
      return () => view.removeEventListener('resize', read);
    }

    const observer = new view.ResizeObserver(read);
    observer.observe(element, { box: 'border-box' });
    return () => observer.disconnect();
  }, [element, layoutKey, pending]);

  const correspondingSize = snapshot && snapshot.element === element && snapshot.layoutKey === layoutKey &&
    inlineSize !== undefined && Math.abs(snapshot.inlineSize - inlineSize) <= 1;
  return {
    ref,
    minBlockSize: pending ? (correspondingSize ? snapshot.blockSize : fallbackBlockSize) : undefined,
  };
}
