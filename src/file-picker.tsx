import {
  forwardRef, useEffect, useId, useImperativeHandle, useRef, useState, type ComponentPropsWithoutRef,
} from 'react';
import { IconButton } from './button';
import { cx } from './cx';

export type FilePickerLabels = {
  choose: string;
  replace: string;
  remove: string;
  empty: string;
};

const defaultLabels: FilePickerLabels = {
  choose: 'Choose file',
  replace: 'Replace file',
  remove: 'Remove file',
  empty: 'No file selected',
};

export type FilePickerProps = Omit<
  ComponentPropsWithoutRef<'input'>,
  'type' | 'multiple' | 'value' | 'defaultValue' | 'className' | 'style'
> & Pick<ComponentPropsWithoutRef<'div'>, 'className' | 'style'> & {
  labels?: Partial<FilePickerLabels>;
  locale?: string;
  onFileChange?: (file: File | null) => void;
};

function fileSize(bytes: number, locale?: string) {
  const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  if (bytes >= 1024 * 1024) return `${format.format(bytes / (1024 * 1024))} MiB`;
  if (bytes >= 1024) return `${format.format(bytes / 1024)} KiB`;
  return `${format.format(bytes)} B`;
}

export const FilePicker = /* @__PURE__ */ forwardRef<HTMLInputElement, FilePickerProps>(
  ({ id, labels: overrides, locale, onFileChange, onChange, disabled, className, style, form, ...props }, ref) => {
    const generatedId = useId();
    const input = useRef<HTMLInputElement>(null);
    const [file, setFile] = useState<File | null>(null);
    const labels = { ...defaultLabels, ...overrides };
    const inputId = id ?? generatedId;
    useImperativeHandle(ref, () => input.current!, []);

    useEffect(() => {
      const control = input.current;
      const ownerForm = control?.form;
      if (!ownerForm || !file) return;
      let active = true;
      const reset = (event: Event) => {
        queueMicrotask(() => {
          if (active && !event.defaultPrevented) {
            control.value = '';
            setFile(null);
            onFileChange?.(null);
          }
        });
      };
      ownerForm.addEventListener('reset', reset);
      return () => {
        active = false;
        ownerForm.removeEventListener('reset', reset);
      };
    }, [file, form, onFileChange]);

    return (
      <div className={cx('om-file-picker', className)} style={style} data-has-file={file ? '' : undefined}>
        <div className="om-file-picker-summary">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <path d="M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10z" />
            <path d="M13 3v7h7" />
          </svg>
          <span className="om-file-picker-name" title={file?.name}>{file?.name ?? labels.empty}</span>
          {file && <span className="om-file-picker-size">{fileSize(file.size, locale)}</span>}
        </div>
        <div className="om-file-picker-actions">
          <IconButton size="sm" aria-label={labels.remove} title={labels.remove} className="om-file-picker-remove"
            disabled={disabled || !file} aria-hidden={!file || undefined} onClick={() => {
              if (!input.current) return;
              input.current.value = '';
              input.current.focus();
              setFile(null);
              onFileChange?.(null);
            }}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
              <path d="m6 6 12 12m0-12L6 18" />
            </svg>
          </IconButton>
          <label htmlFor={inputId} className="om-file-picker-trigger">
            <input {...props} id={inputId} form={form} ref={input} type="file" disabled={disabled}
              className="om-file-picker-input" onChange={event => {
                const next = event.currentTarget.files?.[0] ?? null;
                setFile(next);
                onChange?.(event);
                onFileChange?.(next);
              }} />
            <span className="om-button om-button--secondary om-button--sm">
              <span className="om-file-picker-label">
                <span aria-hidden="true">{labels.choose}</span>
                <span aria-hidden="true">{labels.replace}</span>
                <span>{file ? labels.replace : labels.choose}</span>
              </span>
            </span>
          </label>
        </div>
      </div>
    );
  },
);
FilePicker.displayName = 'FilePicker';
