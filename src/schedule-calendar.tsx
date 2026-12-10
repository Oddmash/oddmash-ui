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
  agenda?: string;
  nextEvent?: string;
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
  onViewChange?: (view: ScheduleView) => void;
  renderEvent?: (event: ScheduleEvent) => ReactNode;
  status?: ReactNode;
}

const defaultLabels: ScheduleCalendarLabels = {
  day: 'Day', week: 'Week', month: 'Month', agenda: 'List', previous: 'Previous period', next: 'Next period',
  today: 'Back to today', view: 'Calendar view', empty: 'No events', openDay: 'Open day view', nextEvent: 'Coming up',
  eventCount: (count) => `${count} ${count === 1 ? 'event' : 'events'}`,
};
const views = ['day', 'week', 'month', 'agenda'] as const;
const directions = new Map([['ArrowLeft', -1], ['ArrowRight', 1], ['ArrowUp', -7], ['ArrowDown', 7]]);

const Chevron = ({ next = false }: { next?: boolean }) => <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5"><path d={next ? 'm6 3 5 5-5 5' : 'm10 3-5 5 5 5'} /></svg>;

export const ScheduleCalendar = ({
  view, date, today, locale = 'en', weekStartsOn = 1, events, labels: overrides, onDateChange,
  onViewChange, renderEvent, status, className, ...sectionProps
}: ScheduleCalendarProps) => {
  const labels = { ...defaultLabels, ...overrides };
  const headingId = useId();
  const agendaHeadingId = useId();
  const monthRef = useRef<HTMLTableElement>(null);
  const pendingFocus = useRef<string | null>(null);
  const activeToggle = useRef<HTMLButtonElement>(null);
  const previousButton = useRef<HTMLButtonElement>(null);
  const focusDayToggle = useRef(false);
  const { days } = getScheduleRange(view, date, weekStartsOn);
  const formatter = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC', calendar: 'gregory' });
  const full = formatter({ year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
  const number = new Intl.NumberFormat(locale);
  const dayOfMonth = (key: string) => number.format(scheduleDate(key).getUTCDate());
  const weekday = formatter({ weekday: 'short' });
  const heading = view === 'month' ? formatter({ year: 'numeric', month: 'long' }).format(scheduleDate(date))
    : view === 'week' || view === 'agenda' ? formatter({ year: 'numeric', month: 'short', day: 'numeric' }).formatRange(scheduleDate(days[0]), scheduleDate(days[6]))
      : full.format(scheduleDate(date));
  const byDate = new Map<string, ScheduleEvent[]>();
  for (const event of events) {
    const group = byDate.get(event.date) ?? [];
    group.push(event);
    byDate.set(event.date, group);
  }
  const daysWithEvents = days.filter((key) => byDate.has(key));
  const followingDay = daysWithEvents.find((key) => key > date);
  useLayoutEffect(() => {
    if (pendingFocus.current === date) {
      monthRef.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus();
      pendingFocus.current = null;
    }
  }, [date]);

  useLayoutEffect(() => {
    if (view === 'day' && focusDayToggle.current) {
      activeToggle.current?.focus();
      focusDayToggle.current = false;
    }
  }, [view]);

  const agenda = (key: string, limit?: number) => {
    const items = byDate.get(key)?.slice(0, limit);
    return items?.length ? <ul className="om-schedule-events">{items.map((event) => {
      const content = <><strong>{event.title}</strong>{event.detail && <small>{event.detail}</small>}</>;
      return <li key={event.id}>{renderEvent ? renderEvent(event) : event.href
        ? <a className="om-schedule-event" href={event.href}>{content}</a>
        : <span className="om-schedule-event">{content}</span>}</li>;
    })}</ul> : <p className="om-schedule-empty">{labels.empty}</p>;
  };

  return <section aria-labelledby={headingId} {...sectionProps} className={cx('om-schedule', className)}>
    <header className={cx('om-schedule-toolbar', view === 'month' ? 'om-schedule-month-toolbar' : undefined)} data-om-fixed-view={!onViewChange || undefined}>
      <div className="om-schedule-period">
        <IconButton ref={previousButton} size="sm" aria-label={labels.previous} onClick={() => onDateChange(shiftScheduleDate(view, date, -1))}><Chevron /></IconButton>
        <h3 id={headingId} aria-live="polite">{heading}</h3>
        <IconButton size="sm" aria-label={labels.next} onClick={() => onDateChange(shiftScheduleDate(view, date, 1))}><Chevron next /></IconButton>
      </div>
      <div className="om-schedule-actions">
        {today && <Button size="sm" variant="ghost" className="om-schedule-return" disabled={date === today}
          aria-hidden={date === today || undefined} data-reserved={date === today || undefined} onClick={() => {
          if (view === 'month') pendingFocus.current = today;
          else (activeToggle.current ?? previousButton.current)?.focus();
          onDateChange(today);
        }}>{labels.today}</Button>}
        {onViewChange && <ToggleGroup className="om-schedule-views" type="single" aria-label={labels.view} value={view} onValueChange={(value) => {
          if (value === 'day' || value === 'week' || value === 'month' || value === 'agenda') onViewChange(value);
        }}>{views.map((item) => <ToggleGroupItem key={item} value={item} ref={item === view ? activeToggle : undefined}>{labels[item]}</ToggleGroupItem>)}</ToggleGroup>}
      </div>
    </header>
    {view === 'month' ? <div className="om-schedule-month-layout">
      <div className="om-schedule-month-panel">
        <table ref={monthRef} className="om-schedule-month" aria-labelledby={headingId}>
          <thead><tr>{days.slice(0, 7).map((key) => <th key={key} scope="col">{weekday.format(scheduleDate(key))}</th>)}</tr></thead>
          <tbody>{Array.from({ length: days.length / 7 }, (_, row) => <tr key={days[row * 7]}>
            {days.slice(row * 7, row * 7 + 7).map((key) => {
              const count = byDate.get(key)?.length ?? 0;
              const parts = full.formatToParts(scheduleDate(key));
              const day = parts.find(part => part.type === 'day')?.value ?? dayOfMonth(key);
              // Keep the visible day a separate word for voice control in locales with attached date units.
              const dateLabel = parts.map((part, index) => {
                if (part.type !== 'day') return part.value;
                const before = /[\p{L}\p{N}\p{M}]$/u.test(parts[index - 1]?.value ?? '') ? ' ' : '';
                const after = /^[\p{L}\p{N}\p{M}]/u.test(parts[index + 1]?.value ?? '') ? ' ' : '';
                return before + part.value + after;
              }).join('');
              return <td key={key} data-adjacent={key.slice(0, 7) !== date.slice(0, 7) || undefined}>
                <button type="button" aria-current={key === today ? 'date' : undefined} aria-pressed={key === date}
                  aria-label={status ? dateLabel : `${dateLabel}, ${count ? labels.eventCount(count) : labels.empty}`}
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
                  <time dateTime={key}>
                    <span className="om-schedule-date-number">{day}</span>
                    {count > 0 && <span className="om-schedule-date-dot" aria-hidden="true" />}
                  </time>
                </button>
              </td>;
            })}
          </tr>)}</tbody>
        </table>
      </div>
      <div className="om-schedule-month-agenda" role="region" aria-labelledby={agendaHeadingId} tabIndex={0}>
        <div className="om-schedule-toolbar om-schedule-agenda-heading">
          <h4 id={agendaHeadingId} aria-live="polite">{full.format(scheduleDate(date))}</h4>
          {onViewChange && <Button size="sm" variant="ghost" onClick={() => {
            focusDayToggle.current = true;
            onViewChange('day');
          }}>{labels.openDay}</Button>}
        </div>
        {status || <>
          {agenda(date)}
          {!byDate.has(date) && followingDay && <div className="om-schedule-following">
            <h5>{labels.nextEvent}</h5>
            <time dateTime={followingDay}>{full.format(scheduleDate(followingDay))}</time>
            {agenda(followingDay, 1)}
          </div>}
        </>}
      </div>
    </div> : status ? <div className="om-schedule-status">{status}</div>
      : view === 'day' ? <div className="om-schedule-agenda">{agenda(date)}</div>
        : <div className={view === 'week' ? 'om-schedule-week' : 'om-schedule-list'}>
          {view === 'agenda' && daysWithEvents.length === 0 && <p className="om-schedule-status om-schedule-empty">{labels.empty}</p>}
          {(view === 'week' ? days : daysWithEvents).map((key) => <div className="om-schedule-agenda" key={key}>
            <h4 className="om-schedule-date-heading">
              <time dateTime={key} aria-current={key === today ? 'date' : undefined}>
                <span className="om-schedule-date-label">{full.format(scheduleDate(key))}</span>
                <span aria-hidden="true">{weekday.format(scheduleDate(key))}</span>
                <strong aria-hidden="true">{dayOfMonth(key)}</strong>
              </time>
            </h4>
            {byDate.has(key) && agenda(key)}
          </div>)}
          {view === 'week' && daysWithEvents.length === 0 && <p className="om-schedule-week-empty om-schedule-status om-schedule-empty">{labels.empty}</p>}
        </div>}
  </section>;
};
