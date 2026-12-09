import { forwardRef, useEffect, useId, useMemo, useRef, useState, type ComponentPropsWithoutRef, type KeyboardEvent } from 'react';
import { Button } from './button';
import { cx } from './cx';
import { Select } from './select';

export type DateCalendarLabels = { previousMonth: string; nextMonth: string; today: string; year?: string };
export type DateCalendarProps = Omit<ComponentPropsWithoutRef<'div'>, 'children' | 'defaultValue' | 'onChange'> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  minYear?: number;
  maxYear?: number;
  minDate?: string;
  maxDate?: string;
  locale?: string;
  labels?: Partial<DateCalendarLabels>;
  disabled?: boolean;
  announcePeriod?: boolean;
};

const defaults = { previousMonth: 'Previous month', nextMonth: 'Next month', today: 'Today' };
const utc = (year: number, month: number, day: number) => {
  const date = new Date(0);
  date.setUTCFullYear(year, month, day);
  return date;
};
const iso = (date: Date) => date.toISOString().slice(0, 10);
const parse = (value: string) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const date = utc(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return iso(date) === value ? date : null;
};
const addDays = (date: Date, amount: number) => utc(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate() + amount);
const addMonths = (date: Date, amount: number) => {
  const first = utc(date.getUTCFullYear(), date.getUTCMonth() + amount, 1);
  const last = utc(first.getUTCFullYear(), first.getUTCMonth() + 1, 0).getUTCDate();
  return utc(first.getUTCFullYear(), first.getUTCMonth(), Math.min(last, date.getUTCDate()));
};
const monthStart = (date: Date) => utc(date.getUTCFullYear(), date.getUTCMonth(), 1);
const localToday = () => {
  const now = new Date();
  return utc(now.getFullYear(), now.getMonth(), now.getDate());
};

export const DateCalendar = forwardRef<HTMLDivElement, DateCalendarProps>(({
  value, defaultValue = '', onValueChange, minYear = 1900, maxYear = 2100, minDate, maxDate, locale = 'en', labels, disabled, announcePeriod = true, className, ...props
}, ref) => {
  if (!Number.isInteger(minYear) || !Number.isInteger(maxYear) || minYear < 1 || maxYear > 9999 || minYear > maxYear) throw new RangeError('DateCalendar requires an ordered year range from 1 to 9999.');
  const explicitMin = minDate === undefined ? null : parse(minDate);
  const explicitMax = maxDate === undefined ? null : parse(maxDate);
  if ((minDate !== undefined && (!explicitMin || explicitMin.getUTCFullYear() < 1)) || (maxDate !== undefined && (!explicitMax || explicitMax.getUTCFullYear() < 1))) throw new RangeError('DateCalendar requires valid YYYY-MM-DD date bounds.');
  const yearStart = utc(minYear, 0, 1);
  const yearEnd = utc(maxYear, 11, 31);
  const minimum = explicitMin && explicitMin > yearStart ? explicitMin : yearStart;
  const maximum = explicitMax && explicitMax < yearEnd ? explicitMax : yearEnd;
  if (minimum > maximum) throw new RangeError('DateCalendar requires overlapping, ordered date and year bounds.');
  const isSelectable = (date: Date) => date >= minimum && date <= maximum;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const supplied = parse(value ?? internalValue);
  const selected = supplied && isSelectable(supplied) ? supplied : null;
  const clamp = (date: Date) => date < minimum ? minimum : date > maximum ? maximum : date;
  const [cursor, setCursor] = useState(() => clamp(selected ?? new Date()));
  const [today, setToday] = useState<Date | null>(null);
  const active = clamp(cursor);
  const first = monthStart(active);
  const monthId = useId();
  const grid = useRef<HTMLTableElement>(null);
  const pendingFocus = useRef(false);
  const selectedKey = selected ? iso(selected) : '';
  const strings = { ...defaults, ...labels };
  const monthFormatter = new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', timeZone: 'UTC', calendar: 'gregory' });
  const year = active.getUTCFullYear();
  const firstYear = minimum.getUTCFullYear();
  const lastYear = maximum.getUTCFullYear();
  const { years, yearSuffix } = useMemo(() => {
    const formatter = new Intl.DateTimeFormat(locale, { year: 'numeric', timeZone: 'UTC', calendar: 'gregory' });
    const parts = formatter.formatToParts(utc(firstYear, 0, 1));
    const yearIndex = parts.findIndex(part => part.type === 'year');
    const suffix = parts.slice(yearIndex + 1).map(part => part.value).join('');
    const options = Array.from({ length: lastYear - firstYear + 1 }, (_, index) => {
      const optionYear = firstYear + index;
      return { value: String(optionYear), label: formatter.format(utc(optionYear, 0, 1)) };
    });
    return { years: options, yearSuffix: suffix };
  }, [firstYear, lastYear, locale]);
  const periodParts = monthFormatter.formatToParts(first);
  const yearPart = periodParts.findIndex(part => part.type === 'year');
  const showYearSelect = years.length > 1 && yearPart !== -1;
  const beforeYear = periodParts.slice(0, yearPart).map(part => part.value).join('').trim();
  const afterYear = periodParts.slice(yearPart + 1).map(part => part.value).join('');
  const afterYearLabel = (afterYear.startsWith(yearSuffix) ? afterYear.slice(yearSuffix.length) : afterYear).trim();
  const periodLabel = periodParts.map(part => part.value).join('');
  const weekdayFormatter = new Intl.DateTimeFormat(locale, { weekday: 'short', timeZone: 'UTC', calendar: 'gregory' });
  const dateFormatter = new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeZone: 'UTC', calendar: 'gregory' });
  const totalDays = addMonths(first, 1).getTime() - first.getTime();
  const length = Math.round(totalDays / 86400000);
  const offset = first.getUTCDay();

  useEffect(() => {
    const now = localToday();
    setToday(now);
    if (!selectedKey) setCursor(now);
  }, [selectedKey]);
  useEffect(() => {
    const next = parse(selectedKey);
    if (next) setCursor(next);
  }, [selectedKey]);
  useEffect(() => {
    if (pendingFocus.current) {
      pendingFocus.current = false;
      grid.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus();
    }
  }, [cursor]);

  const move = (date: Date, focus = false) => {
    pendingFocus.current = focus;
    setCursor(clamp(date));
  };
  const select = (date: Date) => {
    if (disabled || !isSelectable(date)) return;
    const next = iso(date);
    setCursor(date);
    if (value === undefined) setInternalValue(next);
    onValueChange?.(next);
  };
  const onGridKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    let next: Date;
    switch (event.key) {
      case 'ArrowLeft': next = addDays(active, -1); break;
      case 'ArrowRight': next = addDays(active, 1); break;
      case 'ArrowUp': next = addDays(active, -7); break;
      case 'ArrowDown': next = addDays(active, 7); break;
      case 'Home': next = addDays(active, -active.getUTCDay()); break;
      case 'End': next = addDays(active, 6 - active.getUTCDay()); break;
      case 'PageUp': next = addMonths(active, event.shiftKey ? -12 : -1); break;
      case 'PageDown': next = addMonths(active, event.shiftKey ? 12 : 1); break;
      default: return;
    }
    event.preventDefault();
    move(next, true);
  };

  return <div {...props} ref={ref} className={cx('om-date-calendar', className)}>
    <div className="om-date-calendar-header">
      <Button size="sm" variant="ghost" aria-label={strings.previousMonth} disabled={disabled || first.getTime() <= monthStart(minimum).getTime()} onClick={() => move(addMonths(active, -1))}><span aria-hidden="true">‹</span></Button>
      <div className="om-date-calendar-period">
        <span id={monthId} className="om-date-calendar-announcement" aria-live={announcePeriod ? 'polite' : 'off'}>{periodLabel}</span>
        {showYearSelect ? <>
          {beforeYear && <span className="om-date-calendar-period-label" aria-hidden="true">{beforeYear}</span>}
          <Select className="om-date-calendar-year" aria-label={strings.year ?? 'Year'} aria-describedby={monthId}
            options={years} value={String(year)} disabled={disabled}
            onValueChange={next => move(addMonths(active, (Number(next) - year) * 12))} />
          {afterYearLabel && <span className="om-date-calendar-period-label" aria-hidden="true">{afterYearLabel}</span>}
        </> : <span aria-hidden="true">{periodLabel}</span>}
      </div>
      <Button size="sm" variant="ghost" aria-label={strings.nextMonth} disabled={disabled || first.getTime() >= monthStart(maximum).getTime()} onClick={() => move(addMonths(active, 1))}><span aria-hidden="true">›</span></Button>
    </div>
    <table ref={grid} role="grid" aria-labelledby={monthId} className="om-date-calendar-grid">
      <thead><tr>{Array.from({ length: 7 }, (_, index) => <th key={index} scope="col">{weekdayFormatter.format(utc(2024, 0, 7 + index))}</th>)}</tr></thead>
      <tbody>{Array.from({ length: 6 }, (_, row) => <tr key={row}>{Array.from({ length: 7 }, (_, column) => {
        const day = row * 7 + column - offset + 1;
        if (day < 1 || day > length) return <td key={column} />;
        const date = utc(first.getUTCFullYear(), first.getUTCMonth(), day);
        const key = iso(date);
        const current = today !== null && key === iso(today);
        const parts = dateFormatter.formatToParts(date);
        const dayLabel = parts.find(part => part.type === 'day')?.value ?? String(day);
        // Keep the visible day a distinct token for voice control in locales with attached date units.
        const dateLabel = parts.map((part, index) => {
          if (part.type !== 'day') return part.value;
          const before = /[\p{L}\p{N}\p{M}]$/u.test(parts[index - 1]?.value ?? '') ? ' ' : '';
          const after = /^[\p{L}\p{N}\p{M}]/u.test(parts[index + 1]?.value ?? '') ? ' ' : '';
          return before + part.value + after;
        }).join('');
        return <td key={column} aria-selected={key === selectedKey}>
          <button type="button" className="om-date-calendar-day" aria-label={dateLabel} aria-current={current ? 'date' : undefined} data-selected={key === selectedKey || undefined} tabIndex={key === iso(active) ? 0 : -1} disabled={disabled || !isSelectable(date)} onClick={() => select(date)} onKeyDown={onGridKey}>{dayLabel}</button>
        </td>;
      })}</tr>)}</tbody>
    </table>
    <Button className="om-date-calendar-today" size="sm" variant="ghost" disabled={disabled || !today || !isSelectable(today)} onClick={() => { if (today) select(today); }}>{strings.today}</Button>
  </div>;
});
DateCalendar.displayName = 'DateCalendar';
