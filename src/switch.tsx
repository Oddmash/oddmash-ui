import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { cx } from './cx';

export type SwitchProps = Omit<
  ComponentPropsWithoutRef<'input'>,
  'type' | 'role' | 'aria-checked'
>;

export const Switch = /* @__PURE__ */ forwardRef<HTMLInputElement, SwitchProps>(
  ({
    className, onPointerDown, onPointerUp, onPointerCancel, onPointerLeave, onBlur, ...props
  }, ref) => (
    <input
      {...props}
      ref={ref}
      type="checkbox"
      role="switch"
      className={cx('om-switch', className)}
      onPointerDown={event => {
        onPointerDown?.(event);
        if (!event.defaultPrevented && event.button === 0 && event.isPrimary &&
          event.currentTarget.closest('[data-om-motion="fold"]')) {
          event.currentTarget.dataset.omFoldPressed = '';
        }
      }}
      onPointerUp={event => {
        delete event.currentTarget.dataset.omFoldPressed;
        onPointerUp?.(event);
      }}
      onPointerCancel={event => {
        delete event.currentTarget.dataset.omFoldPressed;
        onPointerCancel?.(event);
      }}
      onPointerLeave={event => {
        delete event.currentTarget.dataset.omFoldPressed;
        onPointerLeave?.(event);
      }}
      onBlur={event => {
        delete event.currentTarget.dataset.omFoldPressed;
        onBlur?.(event);
      }}
    />
  ),
);
Switch.displayName = 'Switch';
