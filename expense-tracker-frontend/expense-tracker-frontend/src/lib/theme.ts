import { useEffect, useState } from 'react';

export type ThemePref = 'light' | 'dark' | 'system';

/** localStorage key; index.html reads the same key before first paint so the app never flashes the wrong theme. */
export const THEME_KEY = 'kosh-theme';

const darkQuery = () => (typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null);

export function readThemePref(): ThemePref {
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === 'light' || v === 'dark' ? v : 'system';
  } catch {
    return 'system';
  }
}

export function resolveTheme(pref: ThemePref): 'light' | 'dark' {
  if (pref !== 'system') return pref;
  return darkQuery()?.matches ? 'dark' : 'light';
}

function applyTheme(pref: ThemePref) {
  document.documentElement.dataset.theme = resolveTheme(pref);
}

/** The saved theme choice. 'system' follows the device setting, live. */
export function useTheme() {
  const [pref, setPref] = useState<ThemePref>(readThemePref);

  useEffect(() => {
    applyTheme(pref);
    try {
      if (pref === 'system') localStorage.removeItem(THEME_KEY);
      else localStorage.setItem(THEME_KEY, pref);
    } catch {
      /* private mode: the choice lasts for this visit only */
    }
    const q = darkQuery();
    if (pref !== 'system' || !q) return;
    const onChange = () => applyTheme('system');
    q.addEventListener('change', onChange);
    return () => q.removeEventListener('change', onChange);
  }, [pref]);

  return [pref, setPref] as const;
}
