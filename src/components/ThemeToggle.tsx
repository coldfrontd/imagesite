import { useEffect, useState } from 'react';
import { applyTheme, readTheme, type ThemePref } from '../lib/theme';
import { MonitorIcon, MoonIcon, SunIcon } from './Icons';

const ORDER: ThemePref[] = ['system', 'light', 'dark'];
const LABEL: Record<ThemePref, string> = { system: 'System theme', light: 'Light theme', dark: 'Dark theme' };

export function ThemeToggle() {
  // Starts as "system" on the server and the first client render, then syncs — avoids hydration mismatches.
  const [pref, setPref] = useState<ThemePref>('system');

  useEffect(() => setPref(readTheme()), []);

  useEffect(() => {
    if (pref !== 'system') return;
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => applyTheme('system');
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [pref]);

  const next = ORDER[(ORDER.indexOf(pref) + 1) % ORDER.length];
  const Icon = pref === 'light' ? SunIcon : pref === 'dark' ? MoonIcon : MonitorIcon;

  return (
    <button
      type="button"
      className="btn btn-ghost btn-icon"
      onClick={() => {
        setPref(next);
        applyTheme(next);
      }}
      aria-label={`${LABEL[pref]}. Switch to ${LABEL[next].toLowerCase()}`}
      title={LABEL[pref]}
    >
      <Icon size={17} />
    </button>
  );
}
