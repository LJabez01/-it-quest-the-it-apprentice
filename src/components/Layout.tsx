import { useEffect, useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useGame } from '../hooks/useGame';
import { levelProgress, levelTitle, AVATARS } from '../data/progression';
import { Icon } from './Icon';
import { ProgressBar } from './ui';
import { Toasts } from './Toasts';
import { CelebrationOverlay } from './CelebrationOverlay';

const NAV = [
  { to: '/', label: 'Dashboard', icon: 'LayoutDashboard', end: true },
  { to: '/worlds', label: 'Learning Worlds', icon: 'Map' },
  { to: '/hub', label: 'Lesson Hub', icon: 'Library' },
  { to: '/labs', label: 'Simulation Labs', icon: 'FlaskConical' },
  { to: '/playground/sql', label: 'SQL Playground', icon: 'Database' },
  { to: '/playground/python', label: 'Python Playground', icon: 'Code2' },
  { to: '/playground/playwright', label: 'Playwright Playground', icon: 'Bug' },
  { to: '/achievements', label: 'Achievements', icon: 'Award' },
  { to: '/report', label: 'Skills Report', icon: 'BarChart3' },
  { to: '/profile', label: 'Profile', icon: 'User' },
  { to: '/settings', label: 'Settings', icon: 'Settings' },
];

export function avatarEmoji(id: string) {
  return AVATARS.find((a) => a.id === id)?.emoji ?? '🧑‍💻';
}

export function Layout({ children }: { children: ReactNode }) {
  const { state, level } = useGame();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  const lp = levelProgress(state.xp);

  useEffect(() => {
    setOpen(false);
    document.getElementById('main')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [loc.pathname]);

  // Apply settings to <html>
  useEffect(() => {
    const h = document.documentElement;
    h.classList.toggle('reduce-motion', state.settings.reducedMotion === 'on');
    h.classList.toggle('motion-on', state.settings.reducedMotion === 'off');
    h.classList.toggle('font-large', state.settings.fontScale === 'large');
  }, [state.settings]);

  return (
    <div className="min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-lg focus:bg-violet-600 focus:px-4 focus:py-2 focus:text-white">
        Skip to main content
      </a>

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-800 bg-[#0a0f20]/95 backdrop-blur transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}
        aria-label="Main navigation"
      >
        <div className="flex items-center gap-3 px-5 py-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-cyan-400 shadow-lg shadow-violet-900/50">
            <Icon name="ShieldAlert" className="h-6 w-6 text-slate-950" />
          </div>
          <div>
            <div className="text-lg font-black tracking-tight text-white">IT QUEST</div>
            <div className="text-[11px] font-medium uppercase tracking-widest text-cyan-300/80">The IT Apprentice</div>
          </div>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition focus-ring ${
                  isActive ? 'bg-gradient-to-r from-violet-500/25 to-cyan-500/10 text-white ring-1 ring-violet-500/40' : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'
                }`
              }
            >
              <Icon name={n.icon} className="h-5 w-5" />
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-slate-800 p-4 text-xs text-slate-500">
          Your progress is saved in your browser (localStorage). No account or server needed.
        </div>
      </aside>
      {open && <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={() => setOpen(false)} aria-hidden="true" />}

      <div className="lg:pl-64">
        {/* Top bar */}
        <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-[#070b18]/85 backdrop-blur">
          <div className="flex items-center gap-3 px-4 py-3 sm:px-6">
            <button type="button" className="rounded-lg p-2 text-slate-300 hover:bg-slate-800 focus-ring lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu">
              <Icon name="Menu" />
            </button>
            <NavLink to="/profile" className="flex min-w-0 items-center gap-3 rounded-xl p-1 focus-ring">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 text-xl ring-2 ring-violet-500/50" aria-hidden="true">{avatarEmoji(state.avatar)}</span>
              <span className="hidden min-w-0 sm:block">
                <span className="block truncate text-sm font-semibold text-white">{state.playerName || 'Apprentice'}</span>
                <span className="block text-xs text-slate-400">{levelTitle(level)}</span>
              </span>
            </NavLink>
            <div className="ml-auto flex items-center gap-2 sm:gap-4">
              <div className="hidden w-44 md:block" title={`${lp.current} / ${lp.needed} XP to Level ${level + 1}`}>
                <div className="mb-1 flex justify-between text-[11px] text-slate-400">
                  <span className="font-semibold text-violet-300">Lv {level}</span>
                  <span>{state.xp} XP</span>
                </div>
                <ProgressBar value={lp.ratio} size="sm" label="Level progress" />
              </div>
              <span className="flex items-center gap-1 rounded-full bg-violet-500/15 px-2.5 py-1 text-sm font-semibold text-violet-200 md:hidden">Lv {level}</span>
              <span className="flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-sm font-semibold text-amber-300" title="Coins">
                <Icon name="Coins" className="h-4 w-4" /> {state.coins}
              </span>
              <span className="flex items-center gap-1 rounded-full bg-orange-500/15 px-2.5 py-1 text-sm font-semibold text-orange-300" title="Learning streak (days)">
                <Icon name="Flame" className="h-4 w-4" /> {state.streak.current}
              </span>
            </div>
          </div>
        </header>

        <main id="main" tabIndex={-1} className="mx-auto max-w-7xl px-4 py-6 outline-none sm:px-6 lg:py-8">
          {children}
        </main>
      </div>
      <Toasts />
      <CelebrationOverlay />
    </div>
  );
}
