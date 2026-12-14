import { createRef } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { Field } from '../src/field';
import { FilePicker } from '../src/file-picker';

it('connects the field legend, shared help and error to a single input without removing the error slot', () => {
  const view = (error?: string) => <Field legend="Résumé" description="Single PDF" error={error} reserveErrorSpace>
    {control => <FilePicker {...control} name="resume" />}
  </Field>;
  const { rerender } = render(view());
  const input = screen.getByLabelText('Résumé');
  const slot = input.closest('fieldset')?.querySelector('.om-field-error');
  expect(slot).toHaveAttribute('data-reserve', 'true');
  expect(input).toHaveAccessibleDescription('Single PDF');
  rerender(view('The file is too large.'));
  expect(input).toHaveAttribute('aria-invalid', 'true');
  expect(input).toHaveAccessibleDescription('Single PDF The file is too large.');
  expect(slot).toHaveTextContent('The file is too large.');
  rerender(view());
  expect(input).not.toHaveAttribute('aria-invalid');
  expect(slot).toBeEmptyDOMElement();
});

it('selects, replaces and removes the native form value without losing keyboard focus', async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  const nativeChange = vi.fn();
  const inputRef = createRef<HTMLInputElement>();
  render(<form aria-label="Application">
    <FilePicker aria-label="Résumé file" name="resume" accept=".pdf" required ref={inputRef}
      onFileChange={change} onChange={nativeChange} />
  </form>);
  const input = screen.getByLabelText<HTMLInputElement>('Résumé file');
  expect(inputRef.current).toBe(input);
  expect(input).toBeRequired();
  const first = new File(['first'], 'resume-v1.pdf', { type: 'application/pdf' });
  const replacement = new File(['second'], 'resume-v2.pdf', { type: 'application/pdf' });
  await user.upload(input, first);
  expect(screen.getByText('resume-v1.pdf')).toBeVisible();
  await user.upload(input, replacement);
  expect(screen.getByText('resume-v2.pdf')).toBeVisible();
  expect(input.name).toBe('resume');
  expect(input.files?.[0]).toBe(replacement);
  expect(nativeChange).toHaveBeenCalledTimes(2);
  await user.click(screen.getByRole('button', { name: 'Remove file' }));
  expect(input).toHaveFocus();
  expect(input.files).toHaveLength(0);
  expect(change.mock.calls).toEqual([[first], [replacement], [null]]);
  await user.upload(input, replacement);
  expect(change).toHaveBeenCalledTimes(4);
});

it('clears the displayed file on a native form reset', async () => {
  const user = userEvent.setup();
  const change = vi.fn();
  render(<form aria-label="Application"><FilePicker aria-label="Logo" onFileChange={change} /></form>);
  const input = screen.getByLabelText<HTMLInputElement>('Logo');
  await user.upload(input, new File(['x'], 'logo.png', { type: 'image/png' }));
  screen.getByRole<HTMLFormElement>('form', { name: 'Application' }).reset();
  await waitFor(() => expect(screen.getByText('No file selected')).toBeVisible());
  expect(change).toHaveBeenLastCalledWith(null);
});
