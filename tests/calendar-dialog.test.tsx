import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { Button, DatePicker, Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '../src';

it.each(['day', 'year list', 'calendar heading'])('dismisses a nested %s before the outer Dialog', async (startingControl) => {
  const user = userEvent.setup();
  render(
    <Dialog>
      <DialogTrigger asChild><Button>Edit dates</Button></DialogTrigger>
      <DialogContent>
        <DialogTitle>Dates</DialogTitle>
        <DialogDescription>Choose a due date.</DialogDescription>
        <DatePicker label="Due date" defaultValue="2026-12-09" locale="en" />
      </DialogContent>
    </Dialog>,
  );

  const dialogTrigger = screen.getByRole('button', { name: 'Edit dates' });
  dialogTrigger.focus();
  await user.keyboard('{Enter}');
  const calendarTrigger = screen.getByRole('button', { name: 'Calendar' });
  calendarTrigger.focus();
  await user.keyboard('{Enter}');
  const dialog = screen.getByRole('dialog');
  const panel = screen.getByRole('grid');
  expect(panel).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Wednesday, December 9, 2026' })).toHaveFocus();

  if (startingControl === 'year list') {
    const year = within(panel.parentElement!).getByRole('combobox', { name: 'Year' });
    year.focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(year).toHaveFocus();
    expect(panel).toBeInTheDocument();
    expect(dialog).toBeInTheDocument();
  }

  if (startingControl === 'calendar heading') {
    fireEvent.keyDown(within(panel).getAllByRole('columnheader')[0], { key: 'Escape' });
  } else {
    await user.keyboard('{Escape}');
  }
  expect(panel).not.toBeInTheDocument();
  expect(dialog).toBeInTheDocument();
  expect(calendarTrigger).toHaveAttribute('aria-expanded', 'false');
  expect(calendarTrigger).toHaveFocus();

  await user.keyboard('{Escape}');
  expect(dialog).not.toBeInTheDocument();
  expect(dialogTrigger).toHaveFocus();
});
