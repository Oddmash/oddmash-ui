import { forwardRef, useRef, type ComponentPropsWithoutRef } from 'react';
import { cx } from './cx';
import { Button } from './button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from './dialog';
import type { DialogContentProps } from './dialog';
import type { ReactNode } from 'react';

export type AlertProps = ComponentPropsWithoutRef<'div'> & {
  tone?: 'neutral' | 'danger';
};

export const Alert = /* @__PURE__ */ forwardRef<HTMLDivElement, AlertProps>(
  ({ className, tone = 'neutral', ...props }, ref) => (
    <div
      {...props}
      ref={ref}
      data-tone={tone}
      className={cx('om-alert', className)}
    />
  ),
);
Alert.displayName = 'Alert';

export type AlertDialogProps = Omit<DialogContentProps, 'title' | 'children' | 'role' | 'onEscapeKeyDown' | 'onPointerDownOutside' | 'onInteractOutside'> & {
  open: boolean;
  title: string;
  children: ReactNode;
  confirmLabel?: string;
  confirmTone?: 'default' | 'danger';
  cancelLabel?: string;
  onCancel?: () => void;
  onConfirm: () => void;
};

export const AlertDialog = /* @__PURE__ */ forwardRef<HTMLDivElement, AlertDialogProps>(
  ({ open, title, children, confirmLabel = 'OK', confirmTone = 'default', cancelLabel = 'Cancel', onCancel, onConfirm, className, onOpenAutoFocus, onCloseAutoFocus, ...props }, ref) => {
    const previousFocus = useRef<HTMLElement | null>(null);
    const cancel = useRef<HTMLButtonElement>(null);
    return (
    <Dialog open={open} onOpenChange={nextOpen => { if (!nextOpen) onCancel?.(); }}>
      <DialogContent
        {...props}
        ref={ref}
        role="alertdialog"
        className={cx('om-alert-dialog', className)}
        onOpenAutoFocus={(event) => {
          previousFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
          onOpenAutoFocus?.(event);
          if (!event.defaultPrevented && cancel.current) {
            event.preventDefault();
            cancel.current.focus();
          }
        }}
        onCloseAutoFocus={(event) => {
          onCloseAutoFocus?.(event);
          if (!event.defaultPrevented && previousFocus.current?.isConnected) {
            event.preventDefault();
            previousFocus.current.focus();
          }
        }}
        onEscapeKeyDown={onCancel ? undefined : event => event.preventDefault()}
        onInteractOutside={onCancel ? undefined : event => event.preventDefault()}
      >
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription asChild>
          <div className="om-alert-dialog-description">{children}</div>
        </DialogDescription>
        <div className="om-alert-dialog-actions">
          {onCancel && <Button ref={cancel} variant="secondary" onClick={onCancel}>{cancelLabel}</Button>}
          <Button variant={confirmTone === 'danger' ? 'danger' : 'primary'} onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </DialogContent>
    </Dialog>
    );
  },
);
AlertDialog.displayName = 'AlertDialog';
