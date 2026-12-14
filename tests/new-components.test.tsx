import { createRef, useState } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import {
  Avatar,
  AlertDialog,
  Checkbox,
  Field,
  Radio,
  Select,
  SelectDropdown,
  Spinner,
  Switch,
  Textarea,
  Toast,
  ToastViewport,
} from '../src';

it('preserves independent toast live regions and dismissal inside a viewport', async () => {
  const user = userEvent.setup();
  let dismissed = 0;
  render(
    <ToastViewport>
      <Toast open title="Saved" onDismiss={() => dismissed++} />
      <Toast open title="Failed" tone="danger" onDismiss={() => dismissed++} />
      <Toast open={false} title="Hidden" onDismiss={() => dismissed++} />
    </ToastViewport>,
  );
  expect(screen.getAllByRole('status')[0]).toHaveTextContent('Saved');
  expect(screen.getByRole('alert')).toHaveTextContent('Failed');
  expect(screen.queryByText('Hidden')).not.toBeInTheDocument();
  const dismiss = screen.getAllByRole('button', { name: 'Dismiss notification' });
  expect(dismiss).toHaveLength(2);
  await user.click(dismiss[0]);
  expect(dismissed).toBe(1);
});

it('requires explicit acknowledgment in the alert dialog', async () => {
  const user = userEvent.setup();
  let confirmed = 0;
  const view = render(<AlertDialog open title="Notice" onConfirm={() => confirmed++}>Check connection.</AlertDialog>);
  expect(screen.getByRole('alertdialog', { name: 'Notice' })).toHaveTextContent('Check connection.');
  await user.keyboard('{Escape}');
  expect(screen.getByRole('alertdialog')).toBeVisible();
  await user.click(document.querySelector<HTMLElement>('.om-dialog-overlay')!);
  expect(screen.getByRole('alertdialog')).toBeVisible();
  await user.click(screen.getByRole('button', { name: 'OK' }));
  expect(confirmed).toBe(1);
  view.rerender(<AlertDialog open={false} title="Notice" onConfirm={() => confirmed++}>Check connection.</AlertDialog>);
  expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
});

it('cancels a destructive dialog from Escape or the backdrop and restores focus', async () => {
  const user = userEvent.setup();
  const confirm = vi.fn();
  function ConfirmDelete() {
    const [open, setOpen] = useState(false);
    return <>
      <button onClick={() => setOpen(true)}>Remove item</button>
      <AlertDialog open={open} title="Delete item?" confirmLabel="Delete" confirmTone="danger"
        onCancel={() => setOpen(false)} onConfirm={() => { confirm(); setOpen(false); }}>
        This action is permanent.
      </AlertDialog>
    </>;
  }

  render(<ConfirmDelete />);
  const trigger = screen.getByRole('button', { name: 'Remove item' });
  await user.click(trigger);
  expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();
  expect(screen.getByRole('button', { name: 'Delete' })).toHaveClass('om-button--danger');
  await user.keyboard('{Escape}');
  await waitFor(() => expect(trigger).toHaveFocus());
  expect(confirm).not.toHaveBeenCalled();
  await user.click(trigger);
  await user.click(document.querySelector<HTMLElement>('.om-dialog-overlay')!);
  expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  await waitFor(() => expect(trigger).toHaveFocus());
  expect(confirm).not.toHaveBeenCalled();
  await user.click(trigger);
  await user.click(screen.getByRole('button', { name: 'Delete' }));
  expect(confirm).toHaveBeenCalledOnce();
  await waitFor(() => expect(trigger).toHaveFocus());
});

it('supports rich alert dialog descriptions without nesting block elements in a paragraph', () => {
  render(
    <AlertDialog open title="Notice" onConfirm={() => {}}>
      <section><p>Check connection.</p></section>
    </AlertDialog>,
  );
  const dialog = screen.getByRole('alertdialog', { name: 'Notice' });
  const description = document.getElementById(dialog.getAttribute('aria-describedby') ?? '');
  expect(description?.tagName).toBe('DIV');
  expect(description).toContainElement(screen.getByText('Check connection.'));
  expect(dialog).toHaveAccessibleDescription('Check connection.');
});

it('preserves form values, refs, and disabled fieldset behavior', async () => {
  const user = userEvent.setup();
  const ref = createRef<HTMLTextAreaElement>();
  let values: Record<string, FormDataEntryValue> = {};
  render(
    <form
      onSubmit={(event) => {
        event.preventDefault();
        values = Object.fromEntries(new FormData(event.currentTarget));
      }}
    >
      <label>
        Notes <Textarea ref={ref} name="notes" />
      </label>
      <div>
        <label htmlFor="environment">Environment</label>
        <Select
          id="environment"
          name="environment"
          defaultValue="staging"
          options={[
            { value: 'staging', label: 'Staging' },
            { value: 'production', label: 'Production' },
          ]}
        />
      </div>
      <label>
        <Checkbox name="focus" value="on" /> Focus
      </label>
      <label>
        <Switch name="capture" value="on" /> Capture
      </label>
      <Field legend="Order">
        <label>
          <Radio name="order" value="newest" defaultChecked /> Newest
        </label>
        <label>
          <Radio name="order" value="oldest" /> Oldest
        </label>
      </Field>
      <Field legend="Unavailable" disabled>
        <label>
          <Checkbox name="ignored" defaultChecked /> Ignored
        </label>
      </Field>
      <button type="submit">Submit</button>
    </form>,
  );

  await user.type(screen.getByLabelText('Notes'), 'Ready');
  expect(ref.current).toHaveValue('Ready');
  await user.click(screen.getByRole('combobox', { name: 'Environment' }));
  await user.click(screen.getByRole('option', { name: 'Production' }));
  await user.click(screen.getByRole('checkbox', { name: 'Focus' }));
  await user.click(screen.getByRole('switch', { name: 'Capture' }));
  await user.click(screen.getByRole('radio', { name: 'Oldest' }));
  expect(screen.getByRole('checkbox', { name: 'Ignored' })).toBeDisabled();
  await user.click(screen.getByRole('button', { name: 'Submit' }));
  expect(values).toEqual({
    notes: 'Ready',
    environment: 'production',
    focus: 'on',
    capture: 'on',
    order: 'oldest',
  });
});

it('shows initials during image load and when the image source fails', () => {
  const view = render(
    <Avatar src="/first.png" label="Project owner">
      PO
    </Avatar>,
  );
  const avatar = screen.getByRole('img', { name: 'Project owner' });
  const image = () => avatar.querySelector('img')!;
  expect(avatar).toHaveTextContent('PO');
  expect(image()).not.toBeVisible();
  fireEvent.load(image());
  expect(image()).toBeVisible();
  view.rerender(
    <Avatar src="/second.png" label="Project owner">
      PO
    </Avatar>,
  );
  expect(image()).not.toBeVisible();
  fireEvent.error(image());
  expect(image()).not.toBeVisible();
  expect(avatar).toHaveTextContent('PO');
});

it('uses status live region for neutral notifications and alert for danger notifications', () => {
  const view = render(
    <Toast open title="Changes saved" onDismiss={() => {}}>
      Your settings are up to date.
    </Toast>,
  );

  const statusRegion = screen.getByRole('status');
  expect(statusRegion).toHaveAttribute('aria-atomic', 'true');
  expect(statusRegion).toHaveTextContent('Changes saved');
  expect(statusRegion).toHaveTextContent('Your settings are up to date.');
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();

  view.rerender(
    <Toast open tone="danger" title="Save failed" onDismiss={() => {}}>
      Please check your network connection.
    </Toast>,
  );

  const alertRegion = screen.getByRole('alert');
  expect(alertRegion).toHaveAttribute('aria-atomic', 'true');
  expect(alertRegion).toHaveTextContent('Save failed');
  expect(alertRegion).toHaveTextContent('Please check your network connection.');
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});

it('does not expose message content or a dismiss button when closed', () => {
  render(
    <Toast open={false} title="Hidden notice" onDismiss={() => {}}>
      This detail should not be rendered.
    </Toast>,
  );

  const statusRegion = screen.getByRole('status');
  expect(statusRegion).toBeEmptyDOMElement();
  expect(screen.queryByText('Hidden notice')).not.toBeInTheDocument();
  expect(
    screen.queryByText('This detail should not be rendered.'),
  ).not.toBeInTheDocument();
  expect(
    screen.queryByRole('button', { name: /dismiss/i }),
  ).not.toBeInTheDocument();
});

it('exposes the dismiss button accessible name and activates once via keyboard', async () => {
  const user = userEvent.setup();
  const onDismissEnter = vi.fn();

  const view = render(
    <Toast open title="Export ready" onDismiss={onDismissEnter} />,
  );

  const defaultButton = screen.getByRole('button', {
    name: 'Dismiss notification',
  });
  defaultButton.focus();
  expect(defaultButton).toHaveFocus();
  await user.keyboard('{Enter}');
  expect(onDismissEnter).toHaveBeenCalledTimes(1);

  const onDismissSpace = vi.fn();
  view.rerender(
    <Toast
      open
      title="Export ready"
      dismissLabel="Close export alert"
      onDismiss={onDismissSpace}
    />,
  );

  const customButton = screen.getByRole('button', {
    name: 'Close export alert',
  });
  customButton.focus();
  expect(customButton).toHaveFocus();
  await user.keyboard(' ');
  expect(onDismissSpace).toHaveBeenCalledTimes(1);
});

it('uses the custom component as Select and retains its compatibility alias', () => {
  expect(SelectDropdown).toBe(Select);
  const ref = createRef<HTMLButtonElement>();
  render(<Select ref={ref} aria-label="Environment" options={[{ value: 'staging', label: 'Staging' }]} defaultValue="staging" />);
  expect(ref.current).toBe(screen.getByRole('combobox', { name: 'Environment' }));
  expect(ref.current).toHaveTextContent('Staging');
});

it('renders visual options without changing their keyboard labels or trigger text', async () => {
  const user = userEvent.setup();
  render(<Select aria-label="Status" defaultValue="draft" renderOption={option => <span data-tone={option.value}>{option.label}</span>}
    options={[{ value: 'draft', label: 'Draft' }, { value: 'applied', label: 'Applied' }]} />);
  const trigger = screen.getByRole('combobox', { name: 'Status' });
  await user.click(trigger);
  expect(screen.getByRole('option', { name: 'Applied' }).firstElementChild).toHaveAttribute('data-tone', 'applied');
  await user.keyboard('a{Enter}');
  expect(trigger).toHaveTextContent('Applied');
  expect(trigger.querySelector('[data-tone]')).toBeNull();
  expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
});

it('preserves the live region through a controlled exit and announces semantic tones', async () => {
  const onDismiss = vi.fn();
  const view = render(<Toast open={false} title="Saved" onDismiss={onDismiss} tone="success" />);
  const region = screen.getByRole('status');
  expect(region).toBeEmptyDOMElement();
  view.rerender(<Toast open title="Saved" onDismiss={onDismiss} tone="success" />);
  expect(screen.getByRole('status')).toBe(region);
  expect(region).toHaveTextContent('Saved');
  view.rerender(<Toast open={false} title="Saved" onDismiss={onDismiss} tone="success" />);
  expect(region).toBeEmptyDOMElement();
  expect(screen.queryByRole('button', { name: 'Dismiss notification' })).not.toBeInTheDocument();
  const exit = view.container.querySelector('.om-toast-exit-copy');
  expect(exit).toHaveAttribute('aria-hidden', 'true');
  expect(exit).toHaveAttribute('inert');
  await waitFor(() => expect(screen.queryByText('Saved')).not.toBeInTheDocument());
  view.rerender(<Toast open title="Network unavailable" onDismiss={onDismiss} tone="error" />);
  expect(screen.getByRole('alert')).toHaveTextContent('Network unavailable');
});

it('retains a usable static viewport when animation frame or media APIs are unavailable', () => {
  vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false })));
  vi.stubGlobal('requestAnimationFrame', undefined);
  vi.stubGlobal('cancelAnimationFrame', undefined);
  try {
    const view = render(<ToastViewport><Toast open title="Static notice" onDismiss={() => {}} /></ToastViewport>);
    expect(screen.getByRole('status')).toHaveTextContent('Static notice');
    expect(screen.getByRole('button', { name: 'Dismiss notification' })).toBeInTheDocument();
    view.unmount();
  } finally {
    vi.unstubAllGlobals();
  }
});

it('uses distinct decorative toast icons and supports custom or omitted icons', () => {
  const onDismiss = vi.fn();
  const view = render(<Toast open title="Notification" onDismiss={onDismiss} />);
  const shapes = new Set<string>();
  for (const tone of ['neutral', 'success', 'info', 'warning', 'error', 'loading'] as const) {
    view.rerender(<Toast open title="Notification" onDismiss={onDismiss} tone={tone} />);
    const icon = view.container.querySelector('.om-toast-icon');
    expect(icon).toHaveAttribute('aria-hidden', 'true');
    expect(icon).toHaveAttribute('inert');
    expect(icon?.querySelector('svg')).toHaveAttribute('data-icon', tone);
    shapes.add(icon?.querySelector('svg')?.innerHTML ?? '');
    expect(screen.getByRole(tone === 'error' ? 'alert' : 'status')).toHaveTextContent('Notification');
  }
  expect(shapes.size).toBe(6);
  view.rerender(<Toast open title="Notification" onDismiss={onDismiss} icon={<svg data-testid="custom-icon" />} />);
  expect(screen.getByTestId('custom-icon').closest('.om-toast-icon')).toHaveAttribute('aria-hidden', 'true');
  view.rerender(<Toast open title="Notification" onDismiss={onDismiss} icon={null} />);
  expect(view.container.querySelector('.om-toast-icon')).not.toBeInTheDocument();
});
it('exposes a labelled spinner as an accessible status', () => {
  render(<Spinner label="Loading results" />);

  const spinner = screen.getByRole('status');

  expect(spinner).toHaveTextContent('Loading results');
});

it('hides an unlabelled decorative spinner from assistive technology', () => {
  const { container } = render(<Spinner />);

  expect(container.querySelector('.om-spinner'))
    .toHaveAttribute('aria-hidden', 'true');

  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});