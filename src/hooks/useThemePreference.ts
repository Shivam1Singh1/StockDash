import { useCallback, useEffect, useState } from 'react';
import { useTheme } from 'next-themes';

/** The three states the toggle cycles through, in cycle order. */
export const THEME_PREFERENCES = ['light', 'dark', 'system'] as const;
export type ThemePreference = (typeof THEME_PREFERENCES)[number];

const CHROME_COLOR: Record<'light' | 'dark', string> = {
  dark: '#0f1114',
  light: '#faf8f4',
};

const LABELS: Record<ThemePreference, string> = {
  light: 'Day',
  dark: 'Night',
  system: 'System',
};

export interface ThemeControl {
  /** What the user chose — including `system`. */
  preference: ThemePreference;
  /** What that resolves to right now. */
  resolved: 'light' | 'dark';
  /** Short label for the active preference, e.g. `Night`. */
  label: string;
  /** Label for the state the toggle would move to next. */
  nextLabel: string;
  /** Advance light → dark → system → light. */
  cycle: () => void;
  select: (preference: ThemePreference) => void;
  /** False until the provider has read storage; used to avoid a flash. */
  mounted: boolean;
}

export const useThemePreference = (): ThemeControl => {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  // Before hydration, render as the `:root` default (night) rather than
  // guessing — otherwise the icon flips on mount.
  const preference: ThemePreference =
    mounted && (theme === 'light' || theme === 'dark' || theme === 'system')
      ? theme
      : 'dark';

  const resolved: 'light' | 'dark' =
    mounted && resolvedTheme === 'light' ? 'light' : 'dark';

  useEffect(() => {
    if (!mounted) return;

    const meta = document.querySelector('meta[name="theme-color"]');
    meta?.setAttribute('content', CHROME_COLOR[resolved]);
  }, [mounted, resolved]);

  const cycle = useCallback(() => {
    const index = THEME_PREFERENCES.indexOf(preference);
    setTheme(THEME_PREFERENCES[(index + 1) % THEME_PREFERENCES.length]);
  }, [preference, setTheme]);

  const select = useCallback(
    (next: ThemePreference) => setTheme(next),
    [setTheme],
  );

  const nextIndex =
    (THEME_PREFERENCES.indexOf(preference) + 1) % THEME_PREFERENCES.length;

  return {
    preference,
    resolved,
    label: LABELS[preference],
    nextLabel: LABELS[THEME_PREFERENCES[nextIndex]],
    cycle,
    select,
    mounted,
  };
};
