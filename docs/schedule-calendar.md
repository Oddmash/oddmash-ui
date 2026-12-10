# ScheduleCalendar

Use this component for dated events. Use DateCalendar or DatePicker when the user only needs to choose a date.

```tsx
import { ScheduleCalendar, getScheduleRange } from '@oddmash/ui/schedule-calendar';
import '@oddmash/ui/styles.css';
```

Control `view` and `date` with `onViewChange` and `onDateChange`. The default week starts on Monday. Pass `locale`, translated `labels`, and a `today` date from the same calendar timezone as the events. Dates are Gregorian `YYYY-MM-DD` keys. Convert zoned event instants to those keys before passing them in.

Use `getScheduleRange(view, date, weekStartsOn)` for server queries. It returns `start` (inclusive), `end` (exclusive), and ordered visible `days`, including adjacent days in the month grid. Keep data in the desired display order. Event titles and optional details work without custom markup; use `renderEvent` for router links or domain-specific content. Pass `status` for an accessible loading or error message. Month structure and date controls remain navigable while content loads.

Day view lists the selected day's events. Week view keeps all seven days visible and stacks them in narrow containers, while List (`agenda`) shows only dates with events in the same week. Month view shows counts and lists selected-day events below. Arrow keys move the focused date within month view, including across months.

## 한국어

일정이 있는 달력은 ScheduleCalendar, 날짜 선택만 필요한 입력에는 DateCalendar 또는 DatePicker를 사용합니다. `view`와 `date`를 제어하고, 이벤트와 같은 시간대에서 계산한 `today`, 한국어 `labels`, `locale="ko-KR"`를 전달합니다. 기본 주 시작은 월요일입니다. `getScheduleRange`의 종료일은 제외합니다. 목록 보기는 선택한 주에서 일정이 있는 날짜만 표시합니다. 월간 보기는 일정 건수를 표시하며 날짜를 선택하면 아래에서 해당 일정을 확인할 수 있습니다. 방향키로 날짜를 이동합니다.

## 日本語

予定の表示には ScheduleCalendar、日付の入力だけが必要な場合は DateCalendar または DatePicker を使います。`view` と `date` を管理し、予定と同じタイムゾーンで求めた `today`、日本語の `labels`、`locale="ja-JP"` を指定します。週は既定で月曜に始まります。`getScheduleRange` の終了日は範囲外です。一覧表示では、その週に予定のある日だけを表示します。月表示では日ごとの予定数を表示し、選択した日の予定を下に表示します。矢印キーで日付を移動できます。

## 简体中文

用 ScheduleCalendar 展示日程，只需选择日期时使用 DateCalendar 或 DatePicker。控制 `view` 和 `date`，传入与日程同一时区计算的 `today`、简体中文 `labels` 和 `locale="zh-CN"`。每周默认从星期一开始。`getScheduleRange` 的结束日期不包含在范围内。列表视图只显示当周有日程的日期。月视图显示每天的日程数量，选中日期后可在下方查看当日日程。使用方向键移动日期。
