import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { getScheduleRange, ScheduleCalendar, type ScheduleView } from '../src/schedule-calendar';
import { shiftScheduleDate } from '../src/schedule-calendar-dates';

it('returns exclusive dates across month, year and leap-day boundaries', () => {
  expect(getScheduleRange('day', '2028-02-29').end).toBe('2028-03-01');
  expect(getScheduleRange('week', '2027-01-01')).toMatchObject({ start: '2026-12-28', end: '2027-01-04' });
  expect(getScheduleRange('week', '2027-01-01', 0).start).toBe('2026-12-27');
  expect(getScheduleRange('month', '2026-08-01').days).toHaveLength(42);
  expect(getScheduleRange('month', '2027-02-01').days).toHaveLength(28);
  expect(shiftScheduleDate('month', '2028-01-31', 1)).toBe('2028-02-29');
  expect(() => getScheduleRange('day', '2027-02-29')).toThrow(RangeError);
});

const Fixture = () => {
  const [date, setDate] = useState('2026-12-31');
  const [view, setView] = useState<ScheduleView>('week');
  return <ScheduleCalendar date={date} today="2026-12-31" onDateChange={setDate} view={view} onViewChange={setView}
    events={[{ id: 'one', date: '2026-12-31', title: 'Interview', href: '/interview' }]} />;
};

it('shows week events, exposes month counts and keeps keyboard focus across months', async () => {
  const user = userEvent.setup();
  render(<Fixture />);
  expect(screen.getByRole('link', { name: 'Interview' })).toHaveAttribute('href', '/interview');
  await user.click(screen.getByRole('button', { name: 'Month' }));
  const selected = screen.getByRole('button', { name: /December 31, 2026, 1 event/ });
  expect(selected).toHaveAttribute('aria-current', 'date');
  await user.click(selected);
  await user.keyboard('{ArrowRight}');
  expect(screen.getByRole('button', { name: /January 1, 2027, No events/ })).toHaveFocus();
  expect(screen.queryByRole('link', { name: 'Interview' })).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Open day view' }));
  expect(screen.getByRole('button', { name: 'Day' })).toHaveAttribute('aria-pressed', 'true');
  expect(screen.getByRole('button', { name: 'Day' })).toHaveFocus();
  await user.click(screen.getByRole('button', { name: 'Back to today' }));
  expect(screen.getByRole('link', { name: 'Interview' })).toBeInTheDocument();
});

it('keeps the week range in list mode and omits dates without events', async () => {
  const user = userEvent.setup();
  const range = getScheduleRange('agenda', '2026-12-31');
  expect(range).toEqual(getScheduleRange('week', '2026-12-31'));
  expect(shiftScheduleDate('agenda', '2026-12-31', 1)).toBe('2027-01-07');
  const { container } = render(<Fixture />);
  expect(container.querySelectorAll('.om-schedule-date-heading')).toHaveLength(7);
  const today = container.querySelector('time[aria-current="date"]');
  expect(today).toHaveAttribute('datetime', '2026-12-31');
  expect(today).not.toHaveAttribute('aria-label');
  expect(today?.querySelector('.om-schedule-date-label')).toHaveTextContent('Thursday, December 31, 2026');
  expect(today?.querySelector('strong')).toHaveTextContent('31');
  expect(screen.getByRole('heading', { name: 'Thursday, December 31, 2026' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'List' }));
  expect(screen.getByRole('button', { name: 'List' })).toHaveAttribute('aria-pressed', 'true');
  expect(container.querySelectorAll('.om-schedule-date-heading')).toHaveLength(1);
  expect(screen.getByRole('link', { name: 'Interview' })).toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Next period' }));
  expect(screen.queryByRole('link', { name: 'Interview' })).not.toBeInTheDocument();
  expect(screen.getByText('No events')).toBeInTheDocument();
});

it('offers today only off the current date and previews the next occupied day', async () => {
  const user = userEvent.setup();
  render(<Fixture />);
  await user.click(screen.getByRole('button', { name: 'Month' }));
  expect(screen.queryByRole('button', { name: 'Back to today' })).not.toBeInTheDocument();
  const yesterday = screen.getByRole('button', { name: /December 30, 2026, No events/ });
  await user.click(yesterday);
  expect(screen.getByRole('heading', { name: 'Coming up' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Interview' })).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Back to today' }));
  expect(screen.getByRole('button', { name: /December 31, 2026, 1 event/ })).toHaveFocus();
  expect(screen.queryByRole('button', { name: 'Back to today' })).not.toBeInTheDocument();
});

it('omits view switching and day drill-down without a view change handler', async () => {
  const user = userEvent.setup();
  const Fixed = () => {
    const [date, setDate] = useState('2026-12-31');
    return <ScheduleCalendar view="month" date={date} today="2026-12-31" onDateChange={setDate} events={[]} />;
  };
  render(<Fixed />);
  expect(screen.queryByRole('group', { name: 'Calendar view' })).not.toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Open day view' })).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Next period' }));
  expect(screen.getByRole('table', { name: 'January 2027' })).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'Back to today' }));
  expect(screen.getByRole('button', { name: /December 31, 2026, No events/ })).toHaveFocus();
});

it.each([
  ['ko', /31 일/],
  ['ja', /31 日/],
  ['zh-CN', /31 日/],
])('includes the visible day as a standalone token in %s month button names', (locale, name) => {
  render(<ScheduleCalendar view="month" date="2026-12-31" locale={locale} onDateChange={() => {}} events={[]} />);
  const button = screen.getByRole('button', { name });
  expect(button).toHaveTextContent('31');
  expect(button).toHaveAttribute('aria-pressed', 'true');
});
