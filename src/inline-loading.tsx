import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { cx } from './cx';
import { Spinner } from './spinner';

export type InlineLoadingProps = Omit<ComponentPropsWithoutRef<'span'>, 'children'> & {
  state?: 'idle' | 'loading' | 'success' | 'error';
  label: string;
};

export const InlineLoading = forwardRef<HTMLSpanElement, InlineLoadingProps>(({
  state = 'loading', label, className, ...props
}, ref) => (
  <span role="status" {...props} ref={ref} className={cx('om-inline-loading', className)} data-state={state}>
    {state === 'loading' && <Spinner />}
    {state === 'success' && <span className="om-inline-loading-symbol" aria-hidden="true">✓</span>}
    {state === 'error' && <span className="om-inline-loading-symbol" aria-hidden="true">!</span>}
    {state !== 'idle' && <span>{label}</span>}
  </span>
));
InlineLoading.displayName = 'InlineLoading';
