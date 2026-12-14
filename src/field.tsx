import {
  forwardRef,
  useId,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from 'react';
import { cx } from './cx';

export type FieldControlProps = {
  'aria-labelledby': string;
  'aria-describedby'?: string;
  'aria-invalid'?: true;
};

export type FieldProps = Omit<ComponentPropsWithoutRef<'fieldset'>, 'children'> & {
  legend: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  reserveErrorSpace?: boolean;
  variant?: 'group' | 'plain';
  children?: ReactNode | ((control: FieldControlProps) => ReactNode);
};

export const Field = /* @__PURE__ */ forwardRef<HTMLFieldSetElement, FieldProps>(
  ({ className, legend, description, error, reserveErrorSpace = false, variant = 'group', children,
    'aria-describedby': describedBy, ...props }, ref) => {
    const id = useId();
    const labelId = `${id}-label`;
    const descriptionId = `${id}-description`;
    const errorId = `${id}-error`;
    const hasDescription = description !== undefined && description !== null && description !== false && description !== '';
    const hasError = error !== undefined && error !== null && error !== false && error !== '';
    const control: FieldControlProps = {
      'aria-labelledby': labelId,
      'aria-describedby': cx(describedBy, hasDescription ? descriptionId : undefined, hasError ? errorId : undefined) || undefined,
      'aria-invalid': hasError || undefined,
    };

    return (
      <fieldset {...props} ref={ref}
        aria-describedby={typeof children === 'function' ? describedBy : control['aria-describedby']}
        className={cx('om-field', variant === 'plain' ? 'om-field--plain' : undefined, className)}>
        <legend id={labelId}>{legend}</legend>
        {typeof children === 'function' ? children(control) : children}
        {hasDescription && <div className="om-field-description" id={descriptionId}>{description}</div>}
        {(hasError || reserveErrorSpace) && <div className="om-field-error" data-reserve={reserveErrorSpace || undefined}
          id={errorId} aria-live="polite">{hasError ? error : null}</div>}
      </fieldset>
    );
  },
);
Field.displayName = 'Field';
