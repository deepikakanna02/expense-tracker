import { useEffect, useState, type FormEvent } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { firstName, initials, useAuth } from '../lib/auth';
import { ChartIcon, FlagIcon, HomeIcon, ListIcon, LogoutIcon, MessageIcon, MonitorIcon, MoonIcon, SunIcon, TagIcon } from './Icons';
import { useTheme, type ThemePref } from '../lib/theme';
import Modal from './Modal';

const NAV = [
  { to: '/app', label: 'Overview', icon: HomeIcon, end: true },
  { to: '/app/transactions', label: 'Transactions', icon: ListIcon },
  { to: '/app/categories', label: 'Categories', icon: TagIcon },
  { to: '/app/import', label: 'SMS import', icon: MessageIcon },
];
const THEMES: { value: ThemePref; label: string; icon: typeof SunIcon }[] = [
  { value: 'light', label: 'Light', icon: SunIcon },
  { value: 'dark', label: 'Dark', icon: MoonIcon },
  { value: 'system', label: 'Same as device', icon: MonitorIcon },
];
const PLAN = [
  { to: '/app/fire', label: 'FIRE plan', icon: FlagIcon },
  { to: '/app/markets', label: 'Markets', icon: ChartIcon },
];

/** SVG displacement filter used by .k-rf glass (Chromium only). */
export const RefractFilter = () => (
  <svg aria-hidden="true" width="0" height="0" style={{ position: 'absolute' }}>
    <filter id="refract" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.006 0.012" numOctaves={1} seed={7} result="n" />
      <feGaussianBlur in="n" stdDeviation="2" result="nb" />
      <feDisplacementMap in="SourceGraphic" in2="nb" scale="18" xChannelSelector="R" yChannelSelector="G" />
    </filter>
  </svg>
);

export default function AppShell() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const [theme, setTheme] = useTheme();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearching(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const search = (e: FormEvent) => {
    e.preventDefault();
    setSearching(false);
    navigate(`/app/transactions?search=${encodeURIComponent(query.trim())}`);
    setQuery('');
  };

  const isMac = typeof navigator !== 'undefined' && /mac/i.test(navigator.platform);

  return (
    <div className="k-app">
      <RefractFilter />
      <aside className="k-side k-glass k-rf" aria-label="Sidebar">
        <NavLink to="/app" className="k-brand" aria-label="Kosh home">
          <span aria-hidden="true" className="k-brand-mark k-serif">
            K
          </span>
          <span className="k-serif" style={{ fontSize: 22 }}>
            Kosh
          </span>
        </NavLink>
        <button type="button" className="k-search k-cap k-press" onClick={() => setSearching(true)}>
          Search <kbd className="k-kbd">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
        </button>
        <nav className="k-nav" aria-label="Main">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end}>
              <Icon />
              {label}
            </NavLink>
          ))}
          <p className="k-nav-label" aria-hidden="true">
            Plan
          </p>
          {PLAN.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to}>
              <Icon />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="k-theme" role="radiogroup" aria-label="Theme">
          {THEMES.map(({ value, label, icon: Icon }) => (
            <button key={value} type="button" role="radio" aria-checked={theme === value} aria-label={label} title={label} onClick={() => setTheme(value)}>
              <Icon />
            </button>
          ))}
        </div>
        <div className="k-me">
          <span aria-hidden="true" className="k-avatar">
            {initials(user)}
          </span>
          <span className="k-me-name" title={user?.email}>
            {user?.name || firstName(user) || user?.email}
          </span>
          <button
            type="button"
            className="k-icon-btn"
            aria-label="Log out"
            title="Log out"
            onClick={() => {
              signOut();
              navigate('/login');
            }}
          >
            <LogoutIcon />
          </button>
        </div>
      </aside>

      <Outlet />

      {searching && (
        <Modal title="Search transactions" onClose={() => setSearching(false)}>
          <form onSubmit={search} style={{ display: 'flex', gap: 8 }}>
            <label className="k-sr" htmlFor="k-search-q">
              Search by merchant, note or category
            </label>
            <input
              id="k-search-q"
              className="k-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Swiggy, rent, salary…"
            />
            <button className="k-btn k-btn-primary k-press" type="submit">
              Search
            </button>
          </form>
        </Modal>
      )}
    </div>
  );
}
