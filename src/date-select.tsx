import { forwardRef, useEffect, useId, useReducer, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { Button } from './button';
import { cx } from './cx';
import { DateCalendar, type DateCalendarLabels } from './date-calendar';
import { Select } from './select';

const parts = ['year', 'month', 'day', 'hour', 'minute', 'second'] as const;
type DatePart = typeof parts[number];
type DateParts = Record<DatePart, number>;

export type DateSelectLabels = Record<DatePart | 'clear', string>;
export type DateSelectProps = Omit<ComponentPropsWithoutRef<'fieldset'>, 'children' | 'defaultValue' | 'name' | 'value'> & {
  label: ReactNode;
  labels?: Partial<DateSelectLabels>;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  minYear?: number;
  maxYear?: number;
  name?: string;
  required?: boolean;
  mode?: 'date' | 'date-time';
  showClear?: boolean;
  /** Reuse the styled Select for date parts. Native controls remain the default. */
  partControl?: 'native' | 'select';
};
export type DatePickerLabels = DateSelectLabels & DateCalendarLabels & { calendar: string };
export type DatePickerProps = Omit<DateSelectProps, 'labels' | 'mode'> & {
  labels?: Partial<DatePickerLabels>;
  mode?: 'date' | 'year-month' | 'date-time';
  locale?: string;
  showCalendar?: boolean;
};

const defaultLabels: DateSelectLabels = {
  year: 'Year', month: 'Month', day: 'Day', hour: 'Hour', minute: 'Minute', second: 'Second', clear: 'Clear date and time',
};

const daysInMonth = (year: number, month: number) => {
  if (month === 2) return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28;
  return [4, 6, 9, 11].includes(month) ? 30 : 31;
};

const parse = (value: string, minYear: number, maxYear: number): DateParts | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const [year, month, day, hour, minute, second] = match.slice(1).map(Number);
  if (year < minYear || year > maxYear || month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month) || hour > 23 || minute > 59 || second > 59) return null;
  return { year, month, day, hour, minute, second };
};

const pad = (value: number, length = 2) => String(value).padStart(length, '0');
const format = ({ year, month, day, hour, minute, second }: DateParts) => `${pad(year, 4)}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}:${pad(second)}`;
const range = (first: number, last: number) => Array.from({ length: last - first + 1 }, (_, index) => index + first);

type DateFieldsProps = DatePickerProps & { picker?: boolean };
const DateFields = forwardRef<HTMLFieldSetElement, DateFieldsProps>(({
  label, labels, value, defaultValue = '', onValueChange, minYear = 1900, maxYear = 2100, name, required, disabled, className, form, mode = 'date-time', locale, showCalendar = false, showClear = true, partControl = 'native', picker, ...props
}, ref) => {
  if (!Number.isInteger(minYear) || !Number.isInteger(maxYear) || minYear < 1 || maxYear > 9999 || minYear > maxYear) throw new RangeError('DateSelect requires an ordered year range from 1 to 9999.');
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [, refresh] = useReducer((revision: number) => revision + 1, 0);
  const yearControl = useRef<HTMLSelectElement>(null);
  const yearTrigger = useRef<HTMLButtonElement>(null);
  const validationId = useId();
  const [validationMessage, setValidationMessage] = useState('');
  const styledParts = partControl === 'select';
  const calendarTrigger = useRef<HTMLButtonElement>(null);
  const calendarPanel = useRef<HTMLDivElement>(null);
  const calendarId = useId();
  const [calendarOpen, setCalendarOpen] = useState(false);
  const normalize = (date: string) => mode === 'date' ? /^\d{4}-\d{2}-\d{2}$/.test(date) ? date + 'T00:00:00' : '' : mode === 'year-month' ? /^\d{4}-\d{2}$/.test(date) ? date + '-01T00:00:00' : '' : date;
  const output = (date: string) => mode === 'date' ? date.slice(0, 10) : mode === 'year-month' ? date.slice(0, 7) : date;
  const parsed = parse(normalize(value ?? internalValue), minYear, maxYear);
  const dateValue = parsed ? output(format(parsed)) : '';
  const partError = styledParts && required && !dateValue && validationMessage;
  const describedBy = [props['aria-describedby'], partError ? validationId : undefined].filter(Boolean).join(' ') || undefined;
  const fieldLabels = { ...defaultLabels, ...labels };

  useEffect(() => {
    const owner = (styledParts ? yearTrigger.current : yearControl.current)?.form;
    let active = true;
    const reset = (event: Event) => {
      queueMicrotask(() => {
        if (!active || event.defaultPrevented) return;
        if (value === undefined) setInternalValue(defaultValue);
        setValidationMessage('');
        refresh();
      });
    };
    owner?.addEventListener('reset', reset);
    return () => { active = false; owner?.removeEventListener('reset', reset); };
  }, [defaultValue, form, styledParts, value]);

  const update = (next: string) => {
    const result = output(next);
    setValidationMessage('');
    if (value === undefined) setInternalValue(result);
    onValueChange?.(result);
  };

  const selectPart = (part: DatePart, next: number) => {
    if (disabled) return;
    const now = new Date();
    const current = parsed ?? {
      year: Math.min(maxYear, Math.max(minYear, now.getFullYear())), month: now.getMonth() + 1, day: part === 'month' || part === 'year' ? 1 : now.getDate(), hour: 0, minute: 0, second: 0,
    };
    const updated = { ...current, [part]: next };
    updated.day = Math.min(updated.day, daysInMonth(updated.year, updated.month));
    update(format(updated));
  };

  const options: Record<DatePart, number[]> = {
    year: range(minYear, maxYear), month: range(1, 12), day: range(1, parsed ? daysInMonth(parsed.year, parsed.month) : 31), hour: range(0, 23), minute: range(0, 59), second: range(0, 59),
  };

  const renderParts = (fields: readonly DatePart[]) => <div className="om-date-select-parts">
      {fields.map(part => styledParts ? <div key={part} className="om-date-select-part">
        <span>{fieldLabels[part]}</span>
        <Select ref={part === 'year' ? yearTrigger : undefined} form={form} disabled={disabled} aria-label={fieldLabels[part]}
          aria-required={required} aria-invalid={partError ? true : props['aria-invalid']} aria-describedby={describedBy}
          placeholder="—" value={parsed ? String(parsed[part]) : ''} onValueChange={next => selectPart(part, Number(next))}
          options={options[part].map(option => ({ value: String(option), label: pad(option, part === 'year' ? 4 : 2) }))} />
      </div> : <label key={part}>
        <span>{fieldLabels[part]}</span>
        <span className="om-date-select-control">
          <select ref={part === 'year' ? yearControl : undefined} className="om-select" form={form} value={parsed?.[part] ?? ''} required={required} aria-invalid={props['aria-invalid']} aria-describedby={props['aria-describedby']} onChange={event => selectPart(part, Number(event.currentTarget.value))}>
            <option value="" disabled>—</option>
            {options[part].map(option => <option key={option} value={option}>{pad(option, part === 'year' ? 4 : 2)}</option>)}
          </select>
        </span>
      </label>)}
    </div>;
  const calendarEnabled = showCalendar && mode !== 'year-month';
  useEffect(() => {
    if (calendarEnabled && calendarOpen && !disabled) calendarPanel.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus();
  }, [calendarEnabled, calendarOpen, disabled]);
  const closeCalendar = () => { setCalendarOpen(false); calendarTrigger.current?.focus(); };
  const clear = showClear && !required && <Button type="button" className="om-date-select-clear" variant="ghost" size="sm" disabled={!parsed || disabled} onClick={() => { update(''); setCalendarOpen(false); (styledParts ? yearTrigger.current : yearControl.current)?.focus(); }}>{fieldLabels.clear}</Button>;

  return <fieldset {...props} ref={ref} className={cx('om-date-select', picker ? 'om-date-picker' : undefined, className)} disabled={disabled} form={form}>
    <legend>{label}</legend>
    {renderParts(parts.slice(0, mode === 'year-month' ? 2 : 3))}
    {mode === 'date-time' && renderParts(parts.slice(3))}
    {styledParts && required && (
      <select hidden tabIndex={-1} aria-hidden="true" form={form} disabled={disabled} required value={dateValue}
        onChange={() => {}}
        onInvalid={event => {
          event.preventDefault();
          const control = event.currentTarget;
          setValidationMessage(control.validationMessage);
          const firstInvalid = Array.from(control.form?.elements ?? []).find(field => {
            const candidate = field as HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
            return candidate.willValidate && !candidate.validity.valid;
          });
          if (!firstInvalid || firstInvalid === control) yearTrigger.current?.focus();
        }}
      >
        <option value="" />
        {dateValue && <option value={dateValue} />}
      </select>
    )}
    {partError && <p className="om-date-select-error" id={validationId} role="alert">{partError}</p>}
    {name && <input type="hidden" name={name} form={form} value={dateValue} />}
    {(calendarEnabled || clear) && <div className="om-date-picker-actions">
      {calendarEnabled && <Button ref={calendarTrigger} type="button" variant="secondary" size="sm" aria-expanded={calendarOpen && !disabled} aria-controls={calendarOpen && !disabled ? calendarId : undefined} disabled={disabled} onClick={() => setCalendarOpen(open => !open)}><span aria-hidden="true">▦</span>{labels?.calendar ?? 'Calendar'}</Button>}
      {clear}
    </div>}
    {calendarEnabled && calendarOpen && !disabled && <div id={calendarId} ref={calendarPanel} data-om-calendar-panel="" onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); closeCalendar(); } }}>
      <DateCalendar locale={locale} labels={labels} minYear={minYear} maxYear={maxYear} value={parsed ? format(parsed).slice(0, 10) : ''} onValueChange={date => { update(date + (parsed ? format(parsed).slice(10) : 'T00:00:00')); closeCalendar(); }} />
    </div>}
  </fieldset>;
});
DateFields.displayName = 'DateFields';
export const DateSelect = forwardRef<HTMLFieldSetElement, DateSelectProps>(({ mode = 'date-time', labels, ...props }, ref) =>
  <DateFields {...props} mode={mode} labels={{ clear: mode === 'date' ? 'Clear date' : defaultLabels.clear, ...labels }} ref={ref} />);
DateSelect.displayName = 'DateSelect';

export const DatePicker = forwardRef<HTMLFieldSetElement, DatePickerProps>(({ mode = 'date', showCalendar = true, labels, ...props }, ref) => <DateFields {...props} labels={{ clear: mode === 'date-time' ? 'Clear date and time' : 'Clear date', ...labels }} mode={mode} showCalendar={showCalendar} picker ref={ref} />);
DatePicker.displayName = 'DatePicker';
