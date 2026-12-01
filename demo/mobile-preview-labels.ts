export const getSheetLabels = (t: (text: string) => string) => ({
  close: t('Close dialog'),
  resize: t('Resize sheet'),
  dismiss: t('Dismiss sheet'),
});

export const getRefreshLabels = (t: (text: string) => string) => ({
  pull: t('Pull down to refresh ↓'),
  release: t('Release to refresh'),
  refreshing: t('Refreshing…'),
  success: t('Refreshed'),
  error: t('Refresh failed. Try again.'),
});
