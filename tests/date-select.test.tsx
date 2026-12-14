import { createRef, useState } from 'react';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DateSelect } from '../src';

describe('DateSelect', () => {
  it('provides a named group, localized native choices and second precision', async () => {
    const onValueChange = vi.fn();
    const ref = createRef<HTMLFieldSetElement>();
    render(<form data-testid="form"><DateSelect ref={ref} className="custom" label="날짜 및 시간" labels={{ second: '초' }} name="since" defaultValue="2024-02-29T01:02:03" minYear={2023} maxYear={2025} onValueChange={onValueChange} /></form>);
    const group = screen.getByRole('group', { name: '날짜 및 시간' });
    expect(group).toBe(ref.current);
    expect(group).toHaveClass('om-date-select', 'custom');
    expect(screen.getAllByRole('combobox')).toHaveLength(6);
    expect(screen.getByRole('combobox', { name: 'Year' })).toHaveValue('2024');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: '초' }), '59');
    expect(onValueChange).toHaveBeenLastCalledWith('2024-02-29T01:02:59');
    expect(new FormData(screen.getByTestId('form') as HTMLFormElement).get('since')).toBe('2024-02-29T01:02:59');
  });

  it('clamps the day when the year or month changes, including leap centuries', async () => {
    const onValueChange = vi.fn();
    render(<DateSelect label="Date" defaultValue="2000-02-29T03:04:05" minYear={1900} maxYear={2001} onValueChange={onValueChange} />);
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Year' }), '1900');
    expect(onValueChange).toHaveBeenLastCalledWith('1900-02-28T03:04:05');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Month' }), '1');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Day' }), '31');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Month' }), '4');
    expect(onValueChange).toHaveBeenLastCalledWith('1900-04-30T03:04:05');
    expect(screen.getByRole('combobox', { name: 'Day' })).toHaveValue('30');
  });

  it('supports controlled values and clear restores focus without submitting', async () => {
    const onSubmit = vi.fn(event => event.preventDefault());
    const Example = () => {
      const [value, setValue] = useState('2024-05-06T07:08:09');
      return <form onSubmit={onSubmit}><DateSelect label="Date" value={value} onValueChange={setValue} minYear={2024} maxYear={2024} /><output>{value}</output></form>;
    };
    render(<Example />);
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Hour' }), '23');
    expect(screen.getByRole('status')).toHaveTextContent('2024-05-06T23:08:09');
    await userEvent.click(screen.getByRole('button', { name: 'Clear date and time' }));
    expect(screen.getByRole('combobox', { name: 'Year' })).toHaveFocus();
    expect(screen.getByRole('combobox', { name: 'Year' })).toHaveValue('');
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('does not accept an invalid supplied date; required and disabled retain form semantics', () => {
    const { rerender } = render(<form data-testid="form"><DateSelect label="Date" value="2025-02-30T12:00:00" required name="since" /></form>);
    const form = screen.getByTestId('form') as HTMLFormElement;
    expect(form.checkValidity()).toBe(false);
    expect(screen.getByRole('combobox', { name: 'Year' })).toHaveValue('');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    rerender(<form data-testid="form"><DateSelect label="Date" value="2025-05-05T23:59:59" disabled name="since" required /></form>);
    expect(screen.getByRole('combobox', { name: 'Year' })).toBeDisabled();
    expect(form.checkValidity()).toBe(true);
    expect(new FormData(form).has('since')).toBe(false);
  });

  it('resets an uncontrolled value to its initial value', async () => {
    render(<form data-testid="form"><DateSelect label="Date" defaultValue="2026-01-01T00:00:00" /></form>);
    const minute = screen.getByRole('combobox', { name: 'Minute' });
    await userEvent.selectOptions(minute, '55');
    await act(async () => { (screen.getByTestId('form') as HTMLFormElement).reset(); });
    expect(minute).toHaveValue('0');
  });

  it('keeps a controlled date after a native form reset', async () => {
    render(<form data-testid="form"><DateSelect label="Date" value="2026-05-09T08:07:06" /></form>);
    const form = screen.getByTestId('form') as HTMLFormElement;
    await act(async () => form.reset());
    expect(screen.getByRole('combobox', { name: 'Year' })).toHaveValue('2026');
    expect(screen.getByRole('combobox', { name: 'Minute' })).toHaveValue('7');
  });

  it('does not reset when the form cancels the reset event', async () => {
    render(<form data-testid="form" onReset={event => event.preventDefault()}><DateSelect label="Date" defaultValue="2026-01-01T00:00:00" /></form>);
    const minute = screen.getByRole('combobox', { name: 'Minute' });
    await userEvent.selectOptions(minute, '55');
    await act(async () => { (screen.getByTestId('form') as HTMLFormElement).reset(); });
    expect(minute).toHaveValue('55');
  });

  it('starts empty month/year selections on day one and time selections on today', async () => {
    vi.setSystemTime(new Date(2026, 0, 31, 12));
    try {
      const onValueChange = vi.fn();
      const { unmount } = render(<DateSelect label="Date" minYear={2025} maxYear={2026} onValueChange={onValueChange} />);
      await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Month' }), '4');
      expect(onValueChange).toHaveBeenLastCalledWith('2026-04-01T00:00:00');
      await userEvent.click(screen.getByRole('button', { name: 'Clear date and time' }));
      await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Year' }), '2025');
      expect(onValueChange).toHaveBeenLastCalledWith('2025-01-01T00:00:00');
      unmount();
      render(<DateSelect label="Date" minYear={2025} maxYear={2026} onValueChange={onValueChange} />);
      await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Minute' }), '45');
      expect(onValueChange).toHaveBeenLastCalledWith('2026-01-31T00:45:00');
    } finally {
      vi.useRealTimers();
    }
  });
});

it('supports a date-only value with a shared external reset control', async () => {
  const user = userEvent.setup();
  const onValueChange = vi.fn();
  render(<form data-testid="date-only"><DateSelect mode="date" showClear={false} label="Start date"
    defaultValue="2024-02-29" minYear={2023} maxYear={2025} name="from" onValueChange={onValueChange} /></form>);
  expect(screen.getAllByRole('combobox')).toHaveLength(3);
  expect(screen.queryByRole('button', { name: 'Clear date' })).not.toBeInTheDocument();
  expect(new FormData(screen.getByTestId<HTMLFormElement>('date-only')).get('from')).toBe('2024-02-29');
  await user.selectOptions(screen.getByRole('combobox', { name: 'Year' }), '2025');
  expect(onValueChange).toHaveBeenLastCalledWith('2025-02-28');
  expect(new FormData(screen.getByTestId<HTMLFormElement>('date-only')).get('from')).toBe('2025-02-28');
});

it('composes styled Select parts while preserving leap-day clamping and form reset', async () => {
  const user = userEvent.setup();
  render(<form id="external-date" data-testid="styled-form"><button type="reset">Reset</button>
    <DateSelect form="external-date" partControl="select" mode="date" label="Date" name="start"
      defaultValue="2024-02-29" minYear={2024} maxYear={2025} />
  </form>);
  const year = screen.getByRole('combobox', { name: 'Year' });
  const form = screen.getByTestId<HTMLFormElement>('styled-form');
  year.focus();
  await user.keyboard('{Enter}{ArrowDown}{Enter}');
  expect(year).toHaveTextContent('2025');
  expect(new FormData(form).get('start')).toBe('2025-02-28');
  await user.click(screen.getByRole('button', { name: 'Reset' }));
  expect(year).toHaveTextContent('2024');
  expect(new FormData(form).get('start')).toBe('2024-02-29');
});

it('keeps an empty styled date invalid and redirects focus to the visible year', async () => {
  const user = userEvent.setup();
  const submit = vi.fn(event => event.preventDefault());
  render(<form onSubmit={submit}><DateSelect partControl="select" mode="date" required label="Date" name="start" minYear={2025} maxYear={2025} />
    <button type="submit">Save</button>
  </form>);
  const save = screen.getByRole('button', { name: 'Save' });
  const year = screen.getByRole('combobox', { name: 'Year' });
  await user.click(save);
  expect(submit).not.toHaveBeenCalled();
  expect(year).toHaveFocus();
  expect(year).toHaveAttribute('aria-invalid', 'true');
  expect(screen.getByRole('alert')).not.toBeEmptyDOMElement();
  await user.keyboard('{Enter}{Enter}');
  expect(year).not.toHaveAttribute('aria-invalid');
  await user.click(save);
  expect(submit).toHaveBeenCalledTimes(1);
});

it('focuses the first invalid date when multiple styled dates share a form', async () => {
  const user = userEvent.setup();
  render(<form>
    <DateSelect partControl="select" mode="date" label="Start" required />
    <DateSelect partControl="select" mode="date" label="End" required />
    <button type="submit">Apply</button>
  </form>);
  await user.click(screen.getByRole('button', { name: 'Apply' }));
  const [startYear, endYear] = screen.getAllByRole('combobox', { name: 'Year' });
  expect(startYear).toHaveFocus();
  expect(endYear).toHaveAttribute('aria-invalid', 'true');
});
