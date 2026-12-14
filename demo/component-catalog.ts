import { documentationNavigationComponents } from './docs-navigation-catalog';
import { notificationComponents } from './notification-catalog';

export const dateGuideYears = { minYear: 2025, maxYear: 2027 } as const;
const dateGuideYearProps = `minYear={${dateGuideYears.minYear}} maxYear={${dateGuideYears.maxYear}}`;

export const dateSelectExampleDate = '2026-11-25';
export const dateSelectExampleTime = `${dateSelectExampleDate}T14:30:42`;

export const scheduleExampleDate = '2026-11-17';
export const scheduleExampleEvents = [
  { id: 'review', date: scheduleExampleDate, title: 'Portfolio review' },
  { id: 'interview', date: '2026-11-19', title: 'Design interview' },
] as const;

const loadingExample = (content: string, announce = false) => `const Example = () => {
  const id = useId();
  const [visible, setVisible] = useState(false);

  return (
    <>
      <Button
        variant="secondary"
        aria-expanded={visible}
        aria-controls={id}
        onClick={() => setVisible((current) => !current)}
      >
        {visible ? 'Reset demo' : 'Show loading state'}
      </Button>
      <div id={id} ${announce ? 'role="status"' : 'hidden={!visible}'}>
        {visible && (
          ${content}
        )}
      </div>
    </>
  );
};`;

export const extendedComponents = {
  ...documentationNavigationComponents,
  ...notificationComponents,
  'summary-list': {
    title: 'Summary List',
    group: 'Data display',
    description: 'Review labeled values with optional row actions.',
    usage: 'Use a summary list for settings, record details, or a review step. Give each item a stable ID and supply an action link or button when editing is available.',
    accessibility: 'Terms and values use native description-list semantics. Give repeated actions a distinct accessible name.',
    props: [['items', 'readonly SummaryListItem[]', 'Required']],
    exports: 'SummaryList',
    code: `<SummaryList items={[
  { id: 'environment', label: 'Environment', value: 'Production' },
  { id: 'project', label: 'Project name', value: 'Interaction Inspector' },
]} />`,
  },
  'inline-loading': {
    title: 'Inline Loading',
    group: 'Feedback',
    description: 'Show the status of an operation beside its trigger.',
    usage: 'Keep the status mounted while idle. Supply a short label for loading, success, and error as the operation changes state.',
    accessibility: 'The live region announces text politely. Decorative indicators stay hidden from assistive technology.',
    props: [['state', 'idle | loading | success | error', 'loading'], ['label', 'string', 'Required']],
    exports: 'Button, InlineLoading',
    reactImports: ['useEffect', 'useState'],
    code: `const Example = () => {
  const [state, setState] = useState<'idle' | 'loading' | 'success'>('idle');

  useEffect(() => {
    if (state !== 'loading') return;
    const timer = window.setTimeout(() => setState('success'), 800);
    return () => window.clearTimeout(timer);
  }, [state]);

  return (
    <div>
      <Button
        size="sm"
        aria-disabled={state === 'loading' || undefined}
        onClick={() => { if (state !== 'loading') setState('loading'); }}
      >
        Save project
      </Button>
      <InlineLoading
        state={state}
        label={state === 'success' ? 'Project saved' : 'Saving project'}
      />
    </div>
  );
};`,
  },
  "link-controls": {
    "title": "Link Controls",
    "group": "Documentation",
    "description": "Style links, named icon controls and keyboard shortcuts without changing native behavior.",
    "usage": "Use ButtonLink for navigation, IconButton for an action, and IconLink or PlatformLink for a named icon destination. Supply href and localization yourself.",
    "accessibility": "Name each icon-only control, hide decorative icons, and use Kbd for shortcuts. Platform hover respects reduced motion.",
    "props": [
      [
        "href (links)",
        "string",
        "Required"
      ],
      [
        "aria-label / aria-labelledby (icon controls)",
        "string",
        "Required"
      ],
      [
        "platform",
        "github | npm",
        "Required"
      ],
      [
        "variant",
        "primary | secondary | ghost | danger",
        "Native defaults"
      ],
      [
        "size",
        "sm | md",
        "md"
      ]
    ],
    "exports": "ButtonLink, IconButton, IconLink, PlatformLink, PlatformLinks, Kbd",
    "code": "<>\n  <ButtonLink href=\"#/link-controls\">Read guide</ButtonLink>\n  <IconButton aria-label=\"Open search example\"><span aria-hidden=\"true\">⌕</span></IconButton>\n  <IconLink href=\"#/link-controls\" aria-label=\"Open reference example\"><span aria-hidden=\"true\">↗</span></IconLink>\n  <PlatformLinks role=\"group\" aria-label=\"Platform links\">\n    <PlatformLink platform=\"github\" href=\"#/link-controls\" aria-label=\"GitHub example\" />\n    <PlatformLink platform=\"npm\" href=\"#/link-controls\" aria-label=\"npm example\" />\n  </PlatformLinks>\n  <Kbd>Ctrl K</Kbd>\n</>"
  },
  'link-card': {
    title: 'Link Card',
    group: 'Documentation',
    description: 'Present a document or destination as a single link.',
    usage: 'Use LinkCard for a single destination. The same om-link-card class works in static HTML, and om-link-card-arrow is optional.',
    accessibility: 'Keep the destination clear, avoid nested controls and hide decorative arrows. Focus remains visible and the fill respects reduced motion.',
    props: [['href', 'string', 'Native anchor'], ['className', 'string', 'None']],
    exports: 'LinkCard',
    code: `<LinkCard href="#/link-card">
  <strong>Usage guide</strong> <span className="om-link-card-arrow" aria-hidden="true">→</span>
  <p>Learn how to use the library.</p>
</LinkCard>`,
  },
  'code-block': {
    title: 'Code Block',
    group: 'Documentation',
    description: 'Display readable code with an optional caption and action.',
    usage: 'Compose CodeBlock with CodeBlockHeader, CodeBlockCaption and CodeBlockContent. CodeBlockCopy is a native button; the consumer owns copying and feedback.',
    accessibility: 'Label copy actions and announce the result. A named, focusable code region lets keyboard users scroll long lines. Preserve whitespace and syntax markup.',
    props: [['children', 'ReactNode', 'None'], ['tabIndex (Content)', 'number', 'Native default'], ['onClick (Copy)', 'MouseEventHandler', 'None'], ['type (Copy)', 'button | submit | reset', 'button']],
    exports: 'CodeBlock, CodeBlockHeader, CodeBlockCaption, CodeBlockContent, CodeBlockCopy',
    reactImports: ['useState'],
    code: `const Example = () => {
  const code = 'pnpm add @oddmash/ui';
  const [status, setStatus] = useState('');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setStatus('Copied');
    } catch {
      setStatus('Select the code to copy');
    }
  };

  return (
    <CodeBlock>
      <CodeBlockHeader>
        <CodeBlockCaption>Terminal</CodeBlockCaption>
        <CodeBlockCopy onClick={copy}>Copy code</CodeBlockCopy>
      </CodeBlockHeader>
      <CodeBlockContent tabIndex={0} role="region" aria-label="Terminal code">
        <code>{code}</code>
      </CodeBlockContent>
      <span role="status">{status}</span>
    </CodeBlock>
  );
};`,
  },
  'site-layout': {
    title: 'Site Layout',
    group: 'Documentation',
    description: 'Compose neutral headers, footers and navigation landmarks.',
    usage: 'Combine SiteHeader or SiteFooter with their Inner wrapper and SiteNav. Branding, responsive navigation choices and sticky behavior stay with the product.',
    accessibility: 'Keep native header, footer and nav semantics. Name each navigation landmark when there is more than one, and mark the current link with aria-current.',
    props: [['children', 'ReactNode', 'None'], ['aria-label (SiteNav)', 'string', 'None'], ['className', 'string', 'None']],
    exports: 'SiteHeader, SiteHeaderInner, SiteFooter, SiteFooterInner, SiteNav',
    code: `<>
  <SiteHeader>
    <SiteHeaderInner>
      <strong>Oddmash</strong>
      <SiteNav aria-label="Header navigation example">
        <a href="#/site-layout" aria-current="page">Docs</a>
        <a href="#/site-layout">Examples</a>
      </SiteNav>
    </SiteHeaderInner>
  </SiteHeader>
  <SiteFooter>
    <SiteFooterInner>
      <span>Open source</span>
      <SiteNav aria-label="Footer navigation example">
        <a href="#/site-layout">Docs</a>
      </SiteNav>
    </SiteFooterInner>
  </SiteFooter>
</>`,
  },
  prose: {
    title: 'Prose',
    group: 'Documentation',
    description: 'Style rendered Markdown without choosing a parser.',
    usage: 'Wrap trusted rendered article markup with Prose or the om-prose class. Use ProseScroll around wide tables. The Markdown renderer remains a consumer choice.',
    accessibility: 'Preserve native headings, lists, tables and links. Use the document language and label focusable scroll regions. Code preserves whitespace.',
    props: [['children', 'ReactNode', 'None'], ['lang', 'string', 'Inherited'], ['className', 'string', 'None']],
    exports: 'Prose, ProseScroll',
    code: `<Prose>
  <h3>Usage guide</h3>
  <p>Learn how to use the library.</p>
  <ul><li>Install the package.</li></ul>
  <pre tabIndex={0} role="region" aria-label="Terminal code"><code>pnpm add @oddmash/ui</code></pre>
  <ProseScroll tabIndex={0} role="region" aria-label="Example options table">
    <table>
      <thead><tr><th scope="col">Name</th><th scope="col">Type</th></tr></thead>
      <tbody><tr><td>href</td><td>string</td></tr></tbody>
    </table>
  </ProseScroll>
</Prose>`,
  },
  slider: {
    title: 'Slider', group: 'Forms', description: 'Adjust a numeric value.',
    usage: 'Use a visible label and native range limits.', accessibility: 'Arrow keys adjust the value.',
    props: [['min / max / step', 'number', 'Native defaults']], exports: 'Slider',
    code: '<label>Width <Slider min={100} max={600} defaultValue={320} /></label>',
  },
  'toggle-group': {
    title: 'Toggle Group',
    group: 'Forms',
    description: 'Group toggle buttons for related settings.',
    usage: 'Use single mode for a view choice and multiple mode for independent options. Empty selection is null in single mode and [] in multiple mode. Item values must be unique within each group.',
    accessibility: 'Name the group and icon-only buttons. Tab enters the group once. Use Left and Right in horizontal groups, and Up and Down in vertical groups. Navigation wraps and skips disabled buttons. Home and End move to the edges. Space or Enter toggles the focused button.',
    props: [
      ['type', 'single | multiple', 'Required'],
      ['value / defaultValue (group)', 'string | null (single), readonly string[] (multiple)', 'null / []'],
      ['onValueChange', '(value: string | null) => void (single), (value: string[]) => void (multiple)', 'None'],
      ['orientation', 'horizontal | vertical', 'horizontal'],
      ['disabled (group or item)', 'boolean', 'false'],
      ['value (item)', 'string', 'Required'],
    ],
    exports: 'ToggleGroup, ToggleGroupItem',
    reactImports: ['useState'],
    code: `const Example = () => {
  const [view, setView] = useState<string | null>('grid');
  return (
    <>
      <ToggleGroup aria-label="View mode" type="single" value={view} onValueChange={setView}>
        <ToggleGroupItem value="grid">Grid view</ToggleGroupItem>
        <ToggleGroupItem value="compact" disabled>Compact view</ToggleGroupItem>
        <ToggleGroupItem value="list">List view</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup aria-label="Text formatting" type="multiple" defaultValue={['bold']}>
        <ToggleGroupItem value="bold">Bold</ToggleGroupItem>
        <ToggleGroupItem value="italic">Italic</ToggleGroupItem>
      </ToggleGroup>
    </>
  );
};`,
  },
  'command-palette': {
    title: 'Command Palette', group: 'Navigation', description: 'Find and execute actions.',
    usage: 'Open with an explicit trigger or an opt-in Mod+K shortcut. Supply descriptive grouped results and a consumer-owned filter when needed.', accessibility: 'Use arrow keys, Enter and Escape. Provide distinct result labels and descriptions.',
    props: [['items', 'readonly CommandPaletteItem[]', 'Required'], ['open / defaultOpen', 'boolean', 'false'], ['onOpenChange', '(open: boolean) => void', 'None'], ['shortcut', 'boolean', 'false'], ['dismissLabel', 'string', 'None'], ['maxResults', 'number', 'All'], ['filter', '(item, query) => boolean', 'Default matching']], exports: 'Button, CommandPalette',
    code: `<CommandPalette
  trigger={<Button>Commands</Button>}
  title="Commands"
  description="Choose an action"
  searchLabel="Search commands"
  emptyLabel="No commands found"
  dismissLabel="Close commands"
  items={[
    { id: 'save', label: 'Save project', group: 'Project', description: 'Save current changes', onSelect: () => {} },
    { id: 'guide', label: 'Usage guide', group: 'Documentation', onSelect: () => {} },
  ]}
/>`,
  },
  textarea: {
    title: 'Textarea',
    group: 'Forms',
    description: 'Collect multiline notes and descriptions.',
    usage: 'Use rows to show the expected amount of text.',
    accessibility:
      'Keep a persistent label and associate any hint or error with aria-describedby.',
    props: [['rows', 'number', '2']],
    exports: 'Textarea',
    code: '<label>Release notes\n  <Textarea rows={3} placeholder="Describe what changed" />\n</label>',
  },
  'date-select': {
    title: 'Date Select',
    group: 'Forms',
    description: 'Enter a date or a date and time without opening a calendar.',
    usage: 'The default date-time mode returns YYYY-MM-DDTHH:mm:ss. Use mode="date" for YYYY-MM-DD. Both values are local strings without a timezone. Set showClear={false} when the surrounding form owns the reset.',
    accessibility: 'Each date part has a visible label. The group has a legend and supports keyboard and touch selection. Use required to prevent clearing.',
    props: [
      ['label', 'ReactNode', 'Required'],
      ['labels', 'Partial<DateSelectLabels>', 'English'],
      ['mode', 'date | date-time', 'date-time'],
      ['partControl', 'native | select', 'native'],
      ['showClear', 'boolean', 'true'],
      ['value / defaultValue', 'string', 'Empty'],
      ['onValueChange', '(value: string) => void', 'None'],
      ['minYear / maxYear', 'number', '1900 / 2100'],
      ['required', 'boolean', 'false'],
      ['name', 'string', 'None'],
    ],
    exports: 'DateSelect',
    exampleImports: 'Button, DateSelect',
    reactImports: ['useState'],
    code: `const Example = () => {
  const [date, setDate] = useState('${dateSelectExampleDate}');

  return (
    <>
      <DateSelect label="Date and time" ${dateGuideYearProps} defaultValue="${dateSelectExampleTime}" />
      <div>
        <DateSelect
          label="Date only"
          mode="date"
          ${dateGuideYearProps}
          showClear={false}
          value={date}
          onValueChange={setDate}
        />
        <Button variant="ghost" size="sm" aria-disabled={!date} onClick={() => { if (date) setDate(''); }}>
          Reset date filter
        </Button>
      </div>
    </>
  );
};`,
  },
  'date-calendar': {
    title: 'Date Calendar', group: 'Forms', description: 'Choose a day in a monthly calendar.',
    usage: 'Choose the year in the calendar heading to jump directly to it. The selected date changes when you choose a day. Exact minDate and maxDate bounds intersect the optional year bounds and include both endpoints.',
    accessibility: 'Arrow keys move by day or week. Home and End move within a week, Page Up and Down change month, and Enter selects.',
    props: [['value / defaultValue', 'string', 'Empty'], ['onValueChange', '(value: string) => void', 'None'], ['minYear / maxYear', 'number', '1900 / 2100'], ['minDate / maxDate', 'YYYY-MM-DD', 'Year bounds'], ['locale', 'string', 'en'], ['labels', 'Partial<DateCalendarLabels>', 'English'], ['disabled', 'boolean', 'false'], ['announcePeriod', 'boolean', 'true']],
    exports: 'DateCalendar',
    code: '<DateCalendar defaultValue="2026-11-17" minDate="2025-10-15" maxDate="2027-12-20" />',
  },
  'schedule-calendar': {
    title: 'Schedule Calendar',
    group: 'Data display',
    description: 'Browse dated events in day, week, month, or list views.',
    usage: 'Use Schedule Calendar for events, not date input. Pass local YYYY-MM-DD dates in the event timezone. Use getScheduleRange to fetch the visible start (inclusive) and end (exclusive). Omit onViewChange to keep a fixed view.',
    accessibility: 'In month view, arrow keys move to another date. Dates with events announce their count. Provide localized labels alongside the locale.',
    props: [
      ['view', 'ScheduleView', 'Required'],
      ['date / today', 'YYYY-MM-DD', 'Required / None'],
      ['events', 'readonly ScheduleEvent[]', 'Required'],
      ['onDateChange', '(date: string) => void', 'Required'],
      ['onViewChange', '(view: ScheduleView) => void', 'None'],
      ['locale / weekStartsOn', 'string / ScheduleWeekStart', 'en / 1 (Monday)'],
      ['labels', 'Partial<ScheduleCalendarLabels>', 'English'],
      ['renderEvent / status', 'Event renderer / ReactNode', 'None'],
    ],
    exports: 'ScheduleCalendar',
    reactImports: ['useState'],
    code: `import type { ScheduleView } from '@oddmash/ui/schedule-calendar';

const events = ${JSON.stringify(scheduleExampleEvents, null, 2)};

const Example = () => {
  const [date, setDate] = useState('${scheduleExampleDate}');
  const [view, setView] = useState<ScheduleView>('month');

  return (
    <ScheduleCalendar
      date={date}
      today="${scheduleExampleDate}"
      view={view}
      events={events}
      onDateChange={setDate}
      onViewChange={setView}
    />
  );
};`,
  },
  'date-picker': {
    title: 'Date Picker', group: 'Forms', description: 'Pick a single date with an optional calendar.',
    usage: 'Use date for YYYY-MM-DD, year-month for YYYY-MM, or date-time for YYYY-MM-DDTHH:mm:ss. The calendar is optional.',
    accessibility: 'Native selects and a calendar disclosure provide keyboard and touch selection. Escape closes the calendar and restores focus.',
    props: [['label', 'ReactNode', 'Required'], ['mode', 'date | year-month | date-time', 'date'], ['value / defaultValue', 'string', 'Empty'], ['onValueChange', '(value: string) => void', 'None'], ['labels', 'Partial<DatePickerLabels>', 'English'], ['locale', 'string', 'en'], ['showCalendar', 'boolean', 'true'], ['minYear / maxYear', 'number', '1900 / 2100'], ['required / disabled', 'boolean', 'false'], ['name', 'string', 'None']],
    exports: 'DatePicker',
    code: `<DatePicker label="Date" ${dateGuideYearProps} defaultValue="2026-11-25" />`,
  },
  'date-range-picker': {
    title: 'Date Range Picker', group: 'Forms', description: 'Choose independent start and end dates.',
    usage: 'Each bound can be empty. Set withTime for seconds. Reverse ranges remain editable and invalid until corrected; no value is silently changed.',
    accessibility: 'Each bound has a named group. An invalid range has visible feedback and blocks native form submission.',
    props: [['label / startLabel / endLabel', 'ReactNode', 'Required / Start date / End date'], ['value / defaultValue', 'DateRange', '{ start: "", end: "" }'], ['onValueChange', '(value: DateRange) => void', 'None'], ['withTime', 'boolean', 'false'], ['labels', 'Partial<DatePickerLabels>', 'English'], ['locale', 'string', 'en'], ['startName / endName', 'string', 'None'], ['required / disabled', 'boolean', 'false'], ['invalidMessage', 'string', 'English'], ['minYear / maxYear', 'number', '1900 / 2100'], ['showCalendar', 'boolean', 'true']],
    exports: 'DateRangePicker',
    code: `<DateRangePicker label="Date range" ${dateGuideYearProps} defaultValue={{ start: "2026-11-01", end: "2026-11-25" }} />`,
  },
  select: {
    title: 'Select',
    group: 'Forms',
    description: 'Choose from a compact list of options.',
    usage:
      'Select reserves width for the widest option or placeholder. Set a CSS width when the layout needs a fixed size. Use native select for optgroups, multiple selection, or native validation.',
    accessibility:
      'Provide a visible label. Use arrow keys to move, type to search by label, Enter to select, and Escape to dismiss.',
    props: [
      ['options', 'readonly SelectOption[]', 'Required'],
      ['value / defaultValue', 'string', 'None'],
      ['onValueChange', '(value: string) => void', 'None'],
      ['name', 'string', 'None'],
    ],
    exports: 'Select',
    code: `<div>
  <label htmlFor="environment">Environment</label>
  <Select
    id="environment"
    name="environment"
    defaultValue="staging"
    options={[
      { value: 'staging', label: 'Staging' },
      { value: 'preview', label: 'Preview', disabled: true },
      { value: 'production', label: 'Production' },
    ]}
  />
</div>`,
  },
  checkbox: {
    title: 'Checkbox',
    group: 'Forms',
    description: 'Enable options independently.',
    usage:
      'Use a checkbox when options can be selected independently or submitted together.',
    accessibility:
      'Wrap the checkbox in a label or link the label with htmlFor.',
    props: [['defaultChecked', 'boolean', 'false']],
    exports: 'Checkbox',
    code: '<label>\n  <Checkbox name="events" value="keyboard" defaultChecked /> Capture keyboard events\n</label>',
  },
  radio: {
    title: 'Radio',
    group: 'Forms',
    description: 'Choose one option from a group.',
    usage: 'Give mutually exclusive options the same name and distinct values.',
    accessibility:
      'Use a fieldset and legend to announce the group. Arrow keys select within the group.',
    props: [['name', 'string', 'None']],
    exports: 'Field, Radio',
    code: '<Field legend="Event order">\n  <div>\n    <label><Radio name="order" value="newest" defaultChecked /> Newest first</label>\n    <label><Radio name="order" value="oldest" /> Oldest first</label>\n  </div>\n</Field>',
  },
  switch: {
    title: 'Switch',
    group: 'Forms',
    description: 'Toggle a setting on or off.',
    usage: 'Use a switch for settings that take effect immediately. Set data-om-motion="fold" on the switch or an ancestor for the optional Fold thumb and press feedback.',
    accessibility:
      'Keep the accessible name stable as the value changes. Space toggles the native control.',
    props: [['checked', 'boolean', 'None']],
    exports: 'Switch',
    code: '<label>\n  <Switch defaultChecked /> Capture interactions\n</label>',
  },
  field: {
    title: 'Field',
    group: 'Forms',
    description: 'Group related controls with a shared label.',
    usage:
      'Use a fieldset for related controls. For a standalone input, use the plain variant and spread the render function’s labeling, description, and error attributes onto the control.',
    accessibility:
      'The legend names the group. Disabled fieldsets disable their descendant form controls.',
    props: [['legend', 'ReactNode', 'Required'], ['description', 'ReactNode', 'None'], ['error', 'ReactNode', 'None'], ['reserveErrorSpace', 'boolean', 'false'], ['variant', 'group | plain', 'group']],
    exports: 'Field, Checkbox',
    code: '<Field legend="Events to capture">\n  <div>\n    <label><Checkbox name="events" value="focus" defaultChecked /> Focus</label>\n    <label><Checkbox name="events" value="pointer" /> Pointer</label>\n  </div>\n</Field>',
  },
  alert: {
    title: 'Alert',
    group: 'Feedback',
    description: 'Require acknowledgment of an important message.',
    usage: 'Use AlertDialog for acknowledgment or destructive confirmation, and Alert for inline status.',
    accessibility:
      'The modal traps focus and restores it on close. When cancellation is available, it receives initial focus, and Escape or clicking the backdrop cancels. Inline alerts can use role="alert".',
    props: [['open', 'boolean', 'Required'], ['title', 'string', 'Required'], ['onConfirm', '() => void', 'Required'], ['confirmLabel', 'string', 'OK'], ['confirmTone', 'default | danger', 'default'], ['onCancel', '() => void', 'Optional'], ['cancelLabel', 'string', 'Cancel']],
    exports: 'AlertDialog, Alert, Button',
    code: `import { useState } from 'react';

export const RecordingNotice = () => {
  const [visible, setVisible] = useState(false);

  return (
    <>
      <Button onClick={() => setVisible(true)}>Show alert</Button>
      <AlertDialog open={visible} title="Recording stopped" onConfirm={() => setVisible(false)}>
        Reconnect the inspector to continue capturing events.
      </AlertDialog>
    </>
  );
};`,
  },
  toast: {
    title: 'Toast',
    group: 'Feedback',
    description: 'Confirm a completed action in a dismissible notification.',
    usage:
      'Mount controlled Toasts within ToastViewport to stack notifications. For automatically expiring notifications with a countdown, use ToastProvider and set duration when needed. Hover or focus pauses expiry.',
    accessibility:
      'Use neutral, success, info, warning or loading for polite updates and danger or error for urgent errors. Keep the dismiss button available and restore focus to the next notification or trigger. Custom icons are decorative; use null to hide the icon.',
    props: [
      ['open', 'boolean', 'Required'],
      ['title', 'string', 'Required'],
      ['onDismiss', '() => void', 'Required'],
      ['dismissLabel', 'string', 'Dismiss notification'],
      ['tone', 'neutral | success | info | warning | danger | error | loading', 'neutral'],
      ['icon', 'ReactNode', 'Tone icon; null hides it'],
      ['progress', 'number (0–1)', 'None'],
    ],
    exports: 'Button, Select, ToastProvider, useToast',
    code: `import { useRef, useState } from 'react';

const toastMessages = {
  neutral: { label: 'Notice', title: 'Project updated', description: 'The project has a new update.' },
  loading: { label: 'Loading', title: 'Saving project', description: 'Your changes are being synchronized.' },
  success: { label: 'Success', title: 'Project saved', description: 'Your changes are ready.' },
  info: { label: 'Information', title: 'Export ready', description: 'Your export is available in the project history.' },
  warning: { label: 'Warning', title: 'Connection interrupted', description: 'Your changes are preserved locally. Reconnect before continuing.' },
  error: { label: 'Error', title: 'Save failed', description: 'Your changes could not be synchronized. Check your network connection and retry when you are ready.' },
} as const;

type PreviewTone = keyof typeof toastMessages;

const NoticeControls = () => {
  const trigger = useRef<HTMLButtonElement>(null);
  const { showToast } = useToast();
  const [tone, setTone] = useState<PreviewTone>('success');
  const options = (Object.keys(toastMessages) as PreviewTone[]).map(value => ({ value, label: toastMessages[value].label }));
  const show = () => showToast({
    title: toastMessages[tone].title,
    description: toastMessages[tone].description,
    tone,
    duration: tone === 'neutral' || tone === 'success' || tone === 'info' ? 10000 : null,
    restoreFocusTo: trigger.current,
  });
  return (
    <div className="preview-toast-controls">
      <Select aria-label={'Notification tone'} options={options} value={tone} onValueChange={value => {
        if (Object.hasOwn(toastMessages, value)) setTone(value as PreviewTone);
      }} />
      <Button ref={trigger} variant="secondary" onClick={show}>
        {'Show toast'}
      </Button>
    </div>
  );
};

export const SaveNotice = () => (
  <div className="preview-toast">
    <ToastProvider className="preview-toast-viewport" maxVisible={3}>
      <NoticeControls />
    </ToastProvider>
  </div>
);`,
  },
  progress: {
    title: 'Progress',
    group: 'Feedback',
    description: 'Show completion of an ongoing task.',
    usage:
      'Provide value and max for known progress. Omit value when completion cannot be estimated.',
    accessibility:
      'Use an accessible name. Show the percentage in visible text when progress is determinate.',
    props: [['value', 'number', 'None']],
    exports: 'Button, Progress',
    reactImports: ['useId', 'useState'],
    code: loadingExample(`<label>
            Exporting events (65%)
            <Progress value={65} max={100} data-om-progress-motion />
          </label>`),
  },
  spinner: {
    title: 'Spinner',
    group: 'Feedback',
    description: 'Show that an action is running.',
    usage:
      'Use a spinner alongside the name of the task, or supply a label for a standalone status.',
    accessibility:
      'Provide either visible status text or the spinner label. Animation stops when reduced motion is enabled.',
    props: [['label', 'string', 'None']],
    exports: 'Button, Spinner',
    reactImports: ['useId', 'useState'],
    code: loadingExample(`<>
            <Spinner /> Connecting to inspector
          </>`, true),
  },
  skeleton: {
    title: 'Skeleton',
    group: 'Feedback',
    description: 'Reserve space while content loads.',
    usage:
      'Match the expected layout so loaded content does not shift the surrounding interface.',
    accessibility:
      'Skeleton shapes are decorative. Announce loading separately if the user needs feedback.',
    props: [['style', 'CSSProperties', 'None']],
    exports: 'Skeleton',
    code: "<div>\n  <span>Loading placeholder</span>\n  <Skeleton style={{ width: '60%' }} />\n  <Skeleton />\n  <Skeleton style={{ width: '80%' }} />\n</div>",
  },
  'empty-state': {
    title: 'EmptyState',
    group: 'Feedback',
    description: 'Explain why a view has no content.',
    usage:
      'Name what is missing and include one next action when there is something the user can do.',
    accessibility:
      'Use a heading appropriate to the page hierarchy and a descriptive action label.',
    props: [['children', 'ReactNode', 'None']],
    exports: 'EmptyState, Button',
    code: '<EmptyState>\n  <strong>No events captured</strong>\n  <p>Interact with the page to start filling the timeline.</p>\n  <Button variant="secondary" onClick={() => location.hash = \'/interaction-pattern\'}>\n    Open Interaction Lab\n  </Button>\n</EmptyState>',
  },
  accordion: {
    title: 'Accordion',
    group: 'Navigation',
    description: 'Reveal optional details inline.',
    usage:
      'Use one component per disclosure. Keep the summary short and meaningful.',
    accessibility:
      'The summary is keyboard operable natively. Keep interactive elements in the panel body.',
    props: [['summary', 'ReactNode', 'Required']],
    exports: 'Accordion',
    code: '<Accordion summary="Keyboard shortcuts">\n  Press <kbd>Tab</kbd> to move to the next control and <kbd>Enter</kbd> to activate it.\n</Accordion>',
  },
  breadcrumbs: {
    title: 'Breadcrumbs',
    group: 'Navigation',
    description: 'Show the current page within a hierarchy.',
    usage:
      'Use links to parent pages in a site hierarchy. Set aria-current="page" on the current item. The demo uses buttons to let you change the current crumb on this page.',
    accessibility:
      'Give the landmark a distinct accessible name when the page has multiple navigation regions.',
    props: [['aria-label', 'string', 'Breadcrumb']],
    exports: 'Breadcrumbs',
    reactImports: ['useState'],
    code: `const Example = () => {
  const [selected, setSelected] = useState('Colors');

  return (
    <Breadcrumbs aria-label="Example breadcrumb">
      {['Overview', 'Foundations', 'Colors'].map((page) => (
        <li key={page}>
          <button
            type="button"
            aria-current={page === selected ? 'page' : undefined}
            onClick={(event) => {
              setSelected(page);
              event.currentTarget.focus();
            }}
          >
            {page}
          </button>
        </li>
      ))}
    </Breadcrumbs>
  );
};`,
  },
  pagination: {
    title: 'Pagination',
    group: 'Navigation',
    description: 'Move between pages of results.',
    usage:
      'Use links when each page has a URL. Set aria-current="page" on the active item.',
    accessibility:
      'Label page links and omit or disable unavailable previous and next actions.',
    props: [['aria-label', 'string', 'Pagination']],
    exports: 'Pagination',
    reactImports: ['useState'],
    code: `const Example = () => {
  const [currentPage, setCurrentPage] = useState(2);
  return (
    <Pagination aria-label="Example pagination">
      {[1, 2, 3].map((page) => (
        <button
          key={page}
          type="button"
          aria-label={\`Page \${page}\`}
          aria-current={page === currentPage ? 'page' : undefined}
          onClick={() => setCurrentPage(page)}
        >
          {page}
        </button>
      ))}
    </Pagination>
  );
};`,
  },
  avatar: {
    title: 'Avatar',
    group: 'Data display',
    description: 'Identify people with an image or initials.',
    usage:
      'Pass initials as children. They stay visible until the image loads and serve as a fallback.',
    accessibility:
      'Supply label when the avatar carries identity. Omit it when adjacent text already names the person.',
    props: [['src', 'string', 'None']],
    exports: 'Avatar',
    code: '<div>\n  <Avatar label="Sangmin Park">SP</Avatar>\n  <Avatar label="Design team">DT</Avatar>\n</div>',
  },
  separator: {
    title: 'Separator',
    group: 'Data display',
    description: 'Mark a thematic break in a view.',
    usage: 'Use a separator between related sections with different purposes.',
    accessibility:
      'Use an hr for meaningful separation. Set aria-hidden for a purely decorative line.',
    props: [['ref', 'HTMLHRElement', 'None']],
    exports: 'Separator',
    code: '<div>\n  <strong>Recording settings</strong>\n  <Separator />\n  <span>Export options</span>\n</div>',
  },
  table: {
    title: 'Table',
    group: 'Data display',
    description: 'Compare structured data by row and column.',
    usage:
      'Use native table sections. Wrap wide tables in a scrollable region when needed.',
    accessibility:
      'Give the table a caption and use scope on its column or row headers.',
    props: [['children', 'ReactNode', 'None']],
    exports: 'Table',
    code: '<Table>\n  <caption>Recorded events</caption>\n  <thead><tr><th scope="col">Event</th><th scope="col">Target</th></tr></thead>\n  <tbody>\n    <tr><td>focusin</td><td>Project name</td></tr>\n    <tr><td>click</td><td>Save project</td></tr>\n  </tbody>\n</Table>',
  },
};

export type ExtendedComponentId = keyof typeof extendedComponents;
export const extendedComponentIds = Object.keys(
  extendedComponents,
) as ExtendedComponentId[];
