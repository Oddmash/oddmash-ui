import { useId, useLayoutEffect, useRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { Button, IconButton } from './button';
import { cx } from './cx';
import { ToggleGroup, ToggleGroupItem } from './toggle-group';
import { addScheduleDays, getScheduleRange, scheduleDate, shiftScheduleDate, type ScheduleView, type ScheduleWeekStart } from './schedule-calendar-dates';

export { getScheduleRange, type ScheduleView, type ScheduleWeekStart } from './schedule-calendar-dates';

export interface ScheduleEvent {
  id: string;
  date: string;
  title: string;
  detail?: string;
  href?: string;
}

export interface ScheduleCalendarLabels {
  day: string;
  week: string;
  month: string;
  previous: string;
  next: string;
  today: string;
  view: string;
  empty: string;
  openDay: string;
  eventCount: (count: number) => string;
}

export interface ScheduleCalendarProps extends Omit<ComponentPropsWithoutRef<'section'>, 'children'> {
  view: ScheduleView;
  date: string;
  today?: string;
  locale?: string;
  weekStartsOn?: ScheduleWeekStart;
  events: readonly ScheduleEvent[];
  labels?: Partial<ScheduleCalendarLabels>;
  onDateChange: (date: string) => void;
  onViewChange: (view: ScheduleView) => void;
  renderEvent?: (event: ScheduleEvent) => ReactNode;
  status?: ReactNode;
}

const defaultLabels: ScheduleCalendarLabels = {
  day: 'Day', week: 'Week', month: 'Month', previous: 'Previous period', next: 'Next period',
  today: 'Today', view: 'Calendar view', empty: 'No events', openDay: 'Open day view',
  eventCount: (count) => `${count} ${count === 1 ? 'event' : 'events'}`,
};
const views = ['day', 'week', 'month'] as const;
const directions = new Map([['ArrowLeft', -1], ['ArrowRight', 1], ['ArrowUp', -7], ['ArrowDown', 7]]);

const Chevron = ({ next = false }: { next?: boolean }) => <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5"><path d={next ? 'm6 3 5 5-5 5' : 'm10 3-5 5 5 5'} /></svg>;

export const ScheduleCalendar = ({
  view, date, today, locale = 'en', weekStartsOn = 1, events, labels: overrides, onDateChange,
  onViewChange, renderEvent, status, className, ...sectionProps
}: ScheduleCalendarProps) => {
  const labels = { ...defaultLabels, ...overrides };
  const headingId = useId();
  const monthRef = useRef<HTMLTableElement>(null);
  const pendingFocus = useRef<string | null>(null);
  const dayToggle = useRef<HTMLButtonElement>(null);
  const focusDayToggle = useRef(false);
  const { days } = getScheduleRange(view, date, weekStartsOn);
  const formatter = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC', calendar: 'gregory' });
  const full = formatter({ year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
  const compact = formatter({ month: 'short', day: 'numeric' });
  const dayOfMonth = formatter({ day: 'numeric' });
  const weekday = formatter({ weekday: 'short' });
  const heading = view === 'month' ? formatter({ year: 'numeric', month: 'long' }).format(scheduleDate(date))
    : view === 'week' ? formatter({ year: 'numeric', month: 'short', day: 'numeric' }).formatRange(scheduleDate(days[0]), scheduleDate(days[6]))
      : full.format(scheduleDate(date));
  const byDate = new Map<string, ScheduleEvent[]>();
  for (const event of events) {
    const group = byDate.get(event.date) ?? [];
    group.push(event);
    byDate.set(event.date, group);
  }
  useLayoutEffect(() => {
    if (pendingFocus.current === date) {
      monthRef.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus();
      pendingFocus.current = null;
    }
  }, [date]);

  useLayoutEffect(() => {
    if (view === 'day' && focusDayToggle.current) {
      dayToggle.current?.focus();
      focusDayToggle.current = false;
    }
  }, [view]);

  const agenda = (key: string) => {
    const items = byDate.get(key);
    return items?.length ? <ul className="om-schedule-events">{items.map((event) => {
      const content = <><strong>{event.title}</strong>{event.detail && <small>{event.detail}</small>}</>;
      return <li key={event.id}>{renderEvent ? renderEvent(event) : event.href
        ? <a className="om-schedule-event" href={event.href}>{content}</a>
        : <span className="om-schedule-event">{content}</span>}</li>;
    })}</ul> : <p className="om-schedule-empty">{labels.empty}</p>;
  };

  return <section aria-labelledby={headingId} {...sectionProps} className={cx('om-schedule', className)}>
    <header className="om-schedule-toolbar">
      <h3 id={headingId} aria-live="polite">{heading}</h3>
      <div className="om-schedule-actions">
        <IconButton size="sm" aria-label={labels.previous} onClick={() => onDateChange(shiftScheduleDate(view, date, -1))}><Chevron /></IconButton>
        {today && <Button size="sm" variant="ghost" onClick={() => onDateChange(today)}>{labels.today}</Button>}
        <IconButton size="sm" aria-label={labels.next} onClick={() => onDateChange(shiftScheduleDate(view, date, 1))}><Chevron next /></IconButton>
        <ToggleGroup type="single" aria-label={labels.view} value={view} onValueChange={(value) => {
          if (value === 'day' || value === 'week' || value === 'month') onViewChange(value);
        }}>{views.map((item) => <ToggleGroupItem key={item} value={item} ref={item === 'day' ? dayToggle : undefined}>{labels[item]}</ToggleGroupItem>)}</ToggleGroup>
      </div>
    </header>
    {view === 'month' ? <>
      <table ref={monthRef} className="om-schedule-month" aria-labelledby={headingId}>
        <thead><tr>{days.slice(0, 7).map((key) => <th key={key} scope="col">{weekday.format(scheduleDate(key))}</th>)}</tr></thead>
        <tbody>{Array.from({ length: days.length / 7 }, (_, row) => <tr key={days[row * 7]}>
          {days.slice(row * 7, row * 7 + 7).map((key) => {
            const count = byDate.get(key)?.length ?? 0;
            return <td key={key} data-adjacent={key.slice(0, 7) !== date.slice(0, 7) || undefined}>
              <button type="button" aria-current={key === today ? 'date' : undefined} aria-pressed={key === date}
                aria-label={status ? full.format(scheduleDate(key)) : `${full.format(scheduleDate(key))}, ${count ? labels.eventCount(count) : labels.empty}`}
                tabIndex={key === date ? 0 : -1} onClick={() => {
                  if (key !== date) pendingFocus.current = key;
                  onDateChange(key);
                }} onKeyDown={(event) => {
                  const amount = directions.get(event.key);
                  if (!amount) return;
                  event.preventDefault();
                  const next = addScheduleDays(key, amount);
                  pendingFocus.current = next;
                  onDateChange(next);
                }}>
                <time dateTime={key}>{dayOfMonth.format(scheduleDate(key))}</time>
                {count > 0 && <small aria-hidden="true">{count}</small>}
              </button>
            </td>;
          })}
        </tr>)}</tbody>
      </table>
      <div className="om-schedule-agenda">
        <div className="om-schedule-toolbar om-schedule-agenda-heading">
          <h4>{full.format(scheduleDate(date))}</h4>
          <Button size="sm" variant="ghost" onClick={() => {
            focusDayToggle.current = true;
            onViewChange('day');
          }}>{labels.openDay}</Button>
        </div>
        {status || agenda(date)}
      </div>
    </> : status ? <div className="om-schedule-status">{status}</div> : <div className={view === 'week' ? 'om-schedule-week' : undefined}>
      {days.map((key) => <div className="om-schedule-agenda" key={key} data-today={key === today || undefined}>
        {view === 'week' && <h4><time dateTime={key}>{weekday.format(scheduleDate(key))} {compact.format(scheduleDate(key))}</time>{key === today && <small>{labels.today}</small>}</h4>}
        {agenda(key)}
      </div>)}
    </div>}
  </section>;
};
