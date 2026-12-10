export type ScheduleView = 'day' | 'week' | 'month' | 'agenda';
export type ScheduleWeekStart = 0 | 1;

export const scheduleDate = (key: string) => {
  const date = new Date(`${key}T00:00:00.000Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || !Number.isFinite(+date) ||
      date.toISOString().slice(0, 10) !== key) throw new RangeError('Expected a valid YYYY-MM-DD date');
  return date;
};

const dateKey = (date: Date) => date.toISOString().slice(0, 10);
const offset = (date: Date, days: number) => {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
};
const monthStart = (date: Date, months = 0) => {
  const next = new Date(date);
  next.setUTCDate(1);
  next.setUTCMonth(next.getUTCMonth() + months);
  return next;
};
const weekStart = (date: Date, firstDay: ScheduleWeekStart) =>
  offset(date, -((date.getUTCDay() + 7 - firstDay) % 7));

export const addScheduleDays = (date: string, days: number) => dateKey(offset(scheduleDate(date), days));

export const shiftScheduleDate = (view: ScheduleView, key: string, direction: -1 | 1) => {
  if (view !== 'month') return addScheduleDays(key, direction * (view === 'day' ? 1 : 7));
  const date = scheduleDate(key);
  const monthEnd = offset(monthStart(date, direction + 1), -1);
  return dateKey(offset(monthStart(date, direction), Math.min(date.getUTCDate(), monthEnd.getUTCDate()) - 1));
};

/** A date-only range whose end is exclusive, including all month grid spillover days. */
export const getScheduleRange = (view: ScheduleView, key: string, weekStartsOn: ScheduleWeekStart = 1) => {
  const date = scheduleDate(key);
  const start = view === 'day' ? date : weekStart(view === 'month' ? monthStart(date) : date, weekStartsOn);
  const end = view === 'month'
    ? offset(weekStart(offset(monthStart(date, 1), -1), weekStartsOn), 7)
    : offset(start, view === 'day' ? 1 : 7);
  const days: string[] = [];
  for (let cursor = start; cursor < end; cursor = offset(cursor, 1)) days.push(dateKey(cursor));
  return { start: dateKey(start), end: dateKey(end), days };
};
