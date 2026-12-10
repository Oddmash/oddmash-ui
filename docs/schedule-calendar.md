# ScheduleCalendar

Use this component for dated events. Use DateCalendar or DatePicker when the user only needs to choose a date.

```tsx
import { ScheduleCalendar, getScheduleRange } from '@oddmash/ui/schedule-calendar';
import '@oddmash/ui/styles.css';
```

Control `view` and `date` with `onViewChange` and `onDateChange`. The default week starts on Monday. Pass `locale`, translated `labels`, and a `today` date from the same calendar timezone as the events. Dates are Gregorian `YYYY-MM-DD` keys. Convert zoned event instants to those keys before passing them in.

Use `getScheduleRange(view, date, weekStartsOn)` for server queries. It returns `start` (inclusive), `end` (exclusive), and ordered visible `days`, including adjacent days in the month grid. Keep data in the desired display order. Event titles and optional details work without custom markup; use `renderEvent` for router links or domain-specific content. Pass `status` for an accessible loading or error message. Month structure and date controls remain navigable while content loads.

Day view lists the selected day's events. Week view lists seven days and stacks them in narrow containers. Month view shows counts and lists selected-day events below. Arrow keys move the focused date within month view, including across months.
