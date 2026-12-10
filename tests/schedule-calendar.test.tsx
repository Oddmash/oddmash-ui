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
  await user.click(screen.getByRole('button', { name: 'Today' }));
  expect(screen.getByRole('link', { name: 'Interview' })).toBeInTheDocument();
});
