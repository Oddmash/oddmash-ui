# Oddmash UI 0.14.0

- Add the native single-file `FilePicker` and optional field descriptions, errors, and reserved error space. Uploading and server-side validation remain the application's responsibility.
- Add `useReservedSize` to keep a measured layout slot during loading without reusing measurements after a width or layout-key change.
- Refine the opt-in workspace appearance across controls, tables, feedback, modal actions, and scroll gutters. Add the styled Select option for DateSelect, while keeping native controls as the default.
- Add opt-in ToastProvider options for an always-visible list, replacing the oldest notification, coalescing via an operation key, and hiding the timer bar without disabling expiry.
- Add a danger button variant and optional AlertDialog cancellation. Keep explicit acknowledgment dialogs non-dismissible.

React 18.3.1 and React 19 remain supported. No runtime dependencies were added. The internal workspace reference uses synthetic data and does not contain a consumer migration.
