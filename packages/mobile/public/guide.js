if (navigator.clipboard?.writeText) {
  const { copyCode = 'Copy code', copied = 'Copied', copyError = 'Select the code to copy it' } =
    document.documentElement.dataset;
  for (const frame of document.querySelectorAll('.code-frame')) {
    const code = frame.querySelector('pre > code');
    if (!code) continue;
    const toolbar = document.createElement('div');
    toolbar.className = 'code-toolbar';
    const status = document.createElement('span');
    status.setAttribute('role', 'status');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = copyCode;
    button.addEventListener('click', async () => {
      status.textContent = '';
      try {
        await navigator.clipboard.writeText(code.textContent);
        status.textContent = copied;
      } catch {
        status.textContent = copyError;
      }
    });
    toolbar.append(status, button);
    frame.prepend(toolbar);
  }
}
