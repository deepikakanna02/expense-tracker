import { afterEach, describe, expect, it, vi } from 'vitest';
import { readThemePref, resolveTheme, THEME_KEY } from './theme';

const store = (value: string | null) => vi.stubGlobal('localStorage', { getItem: (k: string) => (k === THEME_KEY ? value : null) });
const device = (dark: boolean) => vi.stubGlobal('window', { matchMedia: () => ({ matches: dark }) });

afterEach(() => vi.unstubAllGlobals());

describe('theme', () => {
  it('reads a saved light or dark choice, and treats anything else as system', () => {
    store('dark');
    expect(readThemePref()).toBe('dark');
    store('light');
    expect(readThemePref()).toBe('light');
    store('purple');
    expect(readThemePref()).toBe('system');
    store(null);
    expect(readThemePref()).toBe('system');
  });

  it('falls back to system when storage is unavailable', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('blocked');
      },
    });
    expect(readThemePref()).toBe('system');
  });

  it('follows the device setting for system, and keeps an explicit choice', () => {
    device(true);
    expect(resolveTheme('system')).toBe('dark');
    expect(resolveTheme('light')).toBe('light');
    device(false);
    expect(resolveTheme('system')).toBe('light');
    expect(resolveTheme('dark')).toBe('dark');
  });
});
