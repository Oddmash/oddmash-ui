import { forwardRef, useCallback, useImperativeHandle, useRef, type ComponentPropsWithoutRef } from 'react';
import { cx } from './cx';

export type ProgressProps = ComponentPropsWithoutRef<'progress'> & {
  'data-om-progress-motion'?: boolean | string;
};

export const Progress = /* @__PURE__ */ forwardRef<
  HTMLProgressElement,
  ProgressProps
>(({ className, 'data-om-progress-motion': motion, ...props }, ref) => {
  const element = useRef<HTMLProgressElement | null>(null);
  const observer = useRef<MutationObserver | null>(null);
  const enabled = motion !== undefined && motion !== false;
  useImperativeHandle(ref, () => element.current!, []);

  const attach = useCallback((node: HTMLProgressElement | null) => {
    observer.current?.disconnect();
    observer.current = null;
    const previous = element.current;
    previous?.removeAttribute('data-om-progress-motion-ready');
    previous?.style.removeProperty('--om-progress-fill');
    element.current = node;

    const Observer = node?.ownerDocument.defaultView?.MutationObserver;
    if (!node || !enabled || !Observer) return;

    const update = () => {
      node.style.setProperty('--om-progress-fill', `${Math.max(0, node.position) * 100}%`);
    };

    update();
    node.setAttribute('data-om-progress-motion-ready', '');
    observer.current = new Observer(update);
    observer.current.observe(node, { attributeFilter: ['value', 'max'] });
  }, [enabled]);

  return (
    <progress
      {...props}
      ref={attach}
      className={cx('om-progress', className)}
      data-om-progress-motion={enabled ? motion : undefined}
    />
  );
});
Progress.displayName = 'Progress';
