import { forwardRef, useImperativeHandle, useRef, type ComponentPropsWithoutRef } from 'react';
import { cx } from './cx';
import { usePauseOffscreenAnimation } from './use-pause-offscreen-animation';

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
  usePauseOffscreenAnimation(spinner, 'data-om-spinner-paused');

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
