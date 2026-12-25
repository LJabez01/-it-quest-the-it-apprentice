import { Link } from 'react-router-dom';
import { WORLDS } from '../data/worlds';
import { isWorldDone, isWorldUnlocked, worldProgress } from '../hooks/useGame';
import type { GameState } from '../types';
import { Icon } from './Icon';

/** Interactive learning path — a zig-zag map of all the worlds. */
export function ProgressionMap({ state, compact }: { state: GameState; compact?: boolean }) {
  const currentIdx = WORLDS.findIndex((w) => isWorldUnlocked(state, w.id) && !isWorldDone(state, w.id));
  return (
    <ol className="relative space-y-0" aria-label="Learning progression map">
      {WORLDS.map((w, i) => {
        const unlocked = isWorldUnlocked(state, w.id);
        const done = isWorldDone(state, w.id);
        const current = i === currentIdx;
        const p = worldProgress(state, w.id);
        const left = i % 2 === 0;
        return (
          <li key={w.id} className="relative">
            {i < WORLDS.length - 1 && (
              <span aria-hidden className={`absolute left-1/2 top-12 h-full w-0.5 -translate-x-1/2 ${done ? 'bg-gradient-to-b from-emerald-400 to-emerald-400/40' : 'bg-slate-700/70'} ${compact ? 'hidden' : 'hidden sm:block'}`} />
            )}
            <div className={`relative flex items-center gap-4 py-3 ${compact ? '' : `sm:w-1/2 ${left ? 'sm:mr-auto sm:flex-row-reverse sm:pr-10 sm:text-right' : 'sm:ml-auto sm:pl-10'}`}`}>
              <Link
                to={unlocked ? `/world/${w.id}` : '#'}
                onClick={(e) => !unlocked && e.preventDefault()}
                aria-disabled={!unlocked}
                aria-label={`Phase ${w.phase}: ${w.name} — ${done ? 'completed' : unlocked ? `${p.done}/${p.total} done` : 'locked'}`}
                className={`relative z-10 flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border-2 transition focus-ring ${
                  done
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                    : current
                      ? 'anim-float border-violet-400 bg-gradient-to-br from-violet-500/40 to-cyan-500/30 text-white shadow-lg shadow-violet-900/60'
                      : unlocked
                        ? 'border-cyan-500/60 bg-slate-800 text-cyan-200 hover:border-cyan-300'
                        : 'cursor-not-allowed border-slate-700 bg-slate-900 text-slate-600'
                }`}
              >
                <Icon name={unlocked ? w.icon : 'Lock'} className="h-7 w-7" />
                {done && <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white"><Icon name="Check" className="h-4 w-4" /></span>}
              </Link>
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Phase {w.phase}{current && <span className="ml-2 rounded bg-violet-500/30 px-1.5 py-0.5 text-violet-200">You are here</span>}</div>
                <div className={`font-semibold ${unlocked ? 'text-white' : 'text-slate-500'}`}>{w.name}</div>
                <div className="text-xs text-slate-400">{w.tagline}</div>
                <div className={`mt-1.5 flex items-center gap-2 ${!compact && left ? 'sm:justify-end' : ''}`}>
                  <div className="h-1.5 w-28 overflow-hidden rounded-full bg-slate-800" role="progressbar" aria-valuenow={Math.round(p.ratio * 100)} aria-valuemin={0} aria-valuemax={100} aria-label={`${w.name} progress`}>
                    <div className={`h-full rounded-full ${done ? 'bg-emerald-400' : 'bg-gradient-to-r from-violet-500 to-cyan-400'}`} style={{ width: `${p.ratio * 100}%` }} />
                  </div>
                  <span className="text-[11px] text-slate-500">{p.done}/{p.total}</span>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
