import { useEffect, useState } from 'react';
import { Select } from '@oddmash/ui/select';
import '@oddmash/ui/styles.css';

type ThemePreference = 'system' | 'light' | 'dark';

const themes = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];

export function ThemeSelect() {
  const [preference, setPreference] = useState<ThemePreference>('system');

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const root = document.documentElement;
    const applyTheme = () => {
      const theme = preference === 'system' ? (media.matches ? 'dark' : 'light') : preference;
      root.dataset.omTheme = theme;
      root.style.colorScheme = theme;
    };
    applyTheme();
    if (preference === 'system') {
      media.addEventListener('change', applyTheme);
      return () => media.removeEventListener('change', applyTheme);
    }
  }, [preference]);

  return (
    <Select
      aria-label="Theme"
      options={themes}
      value={preference}
      onValueChange={(value) => {
        if (value === 'system' || value === 'light' || value === 'dark') setPreference(value);
      }}
    />
  );
}
