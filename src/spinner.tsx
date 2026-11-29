import { forwardRef, useEffect, useImperativeHandle, useRef, type ComponentPropsWithoutRef } from 'react';
import { cx } from './cx';

export type SpinnerProps = Omit<
  ComponentPropsWithoutRef<'span'>,
  'children'
> & { label?: string };

export const Spinner = /* @__PURE__ */ forwardRef<
  HTMLSpanElement,
  SpinnerProps
>(({ className, label, ...props }, ref) => {
  const spinner = useRef<HTMLSpanElement>(null);
  useImperativeHandle(ref, () => spinner.current!, []);

  useEffect(() => {
    const element = spinner.current;
    const view = element?.ownerDocument.defaultView;
    if (!element || !view || typeof view.IntersectionObserver !== 'function') return;
    const document = element.ownerDocument;
    let intersecting = false;

    const update = () => {
      element.toggleAttribute('data-om-spinner-paused', !intersecting || document.hidden);
    };
    const observer = new view.IntersectionObserver(entries => {
      const latest = entries.at(-1);
      if (!latest) return;
      intersecting = latest.isIntersecting;
      update();
    });
    update();
    observer.observe(element);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
      element.removeAttribute('data-om-spinner-paused');
    };
  }, []);

  return (
    <span
      role={label ? 'status' : undefined}
      aria-hidden={label ? undefined : true}
      {...props}
      ref={spinner}
      className={cx('om-spinner', className)}
    >
      {label && <span className="om-spinner-label">{label}</span>}
    </span>
  );
});
Spinner.displayName = 'Spinner';
