import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { resetFolds } from './fold.ts';

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const TABS = [
  { to: '/', label: 'Aujourd’hui', end: true, d: 'M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z' },
  { to: '/paquets', label: 'Tests', end: false, d: 'M4 7h12v13H4zM8 4h12v13' },
  { to: '/matieres', label: 'Matières', end: false, d: 'M4 19.5v-15A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5 1.5 1.5 0 0 0 5.5 21H20M8 7h8M8 11h5' },
  { to: '/tableau', label: 'Suivi', end: false, d: 'M4 20V10M10 20V4M16 20v-7M22 20H2' },
  { to: '/reglages', label: 'Réglages', end: false, d: 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4' },
];

export function TabBar() {
  const { pathname } = useLocation();
  // Switching to another tab folds every list; touching the current tab leaves them as they are.
  const isCurrent = (to: string, end: boolean) => (end ? pathname === to : pathname === to || pathname.startsWith(`${to}/`));
  const active = TABS.findIndex((t) => isCurrent(t.to, t.end));

  // Each change of tab plays the "lens" animation once more: two identical animations, alternated,
  // so that the browser restarts it. Coming from a page without a current tab, the pill just appears.
  const previous = useRef(active);
  const [moves, setMoves] = useState(0);
  const [glide, setGlide] = useState(true);
  useEffect(() => {
    if (previous.current === active) return;
    setGlide(previous.current !== -1 && active !== -1);
    if (previous.current !== -1 && active !== -1) setMoves((n) => n + 1);
    previous.current = active;
  }, [active]);

  return (
    <nav className="tabbar" aria-label="Navigation principale">
      <div className={`tabbar-inner${moves > 0 ? ` moved-${moves % 2}` : ''}`}>
        <span
          className={`tab-pill${active === -1 ? ' hidden' : ''}${glide ? '' : ' no-glide'}`}
          style={{ '--i': Math.max(active, 0), '--n': TABS.length } as CSSProperties}
          aria-hidden="true"
        />
        {TABS.map((t) => (
          <NavLink key={t.to} to={t.to} end={t.end} onClick={() => !isCurrent(t.to, t.end) && resetFolds()} className={({ isActive }) => `tab${isActive ? ' active' : ''}`}>
            {icon(t.d)}
            <span>{t.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
