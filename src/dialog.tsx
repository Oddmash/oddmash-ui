import { forwardRef, type ComponentPropsWithoutRef } from 'react';
import { cx } from './cx';
import { dialogEscapeGuards } from './dialog-escape-guards';
import * as DialogPrimitive from '@radix-ui/react-dialog';

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;
export const DialogTitle = DialogPrimitive.Title;
export const DialogDescription = /* @__PURE__ */ forwardRef<
  HTMLParagraphElement,
  ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description {...props} ref={ref} className={cx('om-dialog-description', className)} />
));
DialogDescription.displayName = 'DialogDescription';
export type DialogContentProps = ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
  container?: ComponentPropsWithoutRef<typeof DialogPrimitive.Portal>['container'];
  theme?: 'light' | 'dark';
};

export const DialogContent = /* @__PURE__ */ forwardRef<HTMLDivElement, DialogContentProps>(
  ({ className, children, container, theme, onEscapeKeyDown, ...props }, ref) => (
    <DialogPrimitive.Portal container={container}>
      <DialogPrimitive.Overlay className="om-dialog-overlay" data-om-theme={theme} />
      <DialogPrimitive.Content
        {...props}
        onEscapeKeyDown={(event) => {
          const wasPrevented = event.defaultPrevented;
          onEscapeKeyDown?.(event);

          if (wasPrevented) return;

          const target = event.target;

          if (!(target instanceof HTMLElement)) return;

          const openSelect = target.closest('[data-om-select-trigger][aria-expanded="true"]');
          const calendarPanel = target.closest('[data-om-calendar-panel]');

          // Radix handles Escape in capture. Veto only the outer dismissal so
          // the nested control can handle the same event and restore focus.
          if (openSelect) dialogEscapeGuards.add(event);
          if ((openSelect || calendarPanel) && !event.defaultPrevented) event.preventDefault();
        }}
        ref={ref}
        data-om-theme={theme}
        className={cx('om-dialog-content', className)}
      >
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  ),
);
DialogContent.displayName = 'DialogContent';
