import { Link, useParams } from 'react-router-dom';
import { useGame, isLessonUnlocked, isMissionUnlocked, isWorldDone, isWorldUnlocked, worldProgress } from '../hooks/useGame';
import { Card, EmptyState, Pill, ProgressBar } from '../components/ui';
import { Icon } from '../components/Icon';
import { ProgressionMap } from '../components/ProgressionMap';
import { WORLDS, WORLD_MAP, SKILL_LABELS, prerequisiteOf } from '../data/worlds';
import { lessonsOf, missionOf } from '../data/content';
import { topicsOf } from '../data/handbook';
import { pct } from '../utils/scoring';
import type { WorldId } from '../types';

export function WorldsPage() {
  const { state } = useGame();
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">Learning Worlds</h1>
        <p className="mt-1 text-slate-400">The seven phases of your apprenticeship. Finish all the lessons and the mission of a world to unlock the next one. The QA Testing Lab (Phase 7) opens right after the HQ orientation, so you can study it alongside the others.</p>
      </header>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="grid gap-4 sm:grid-cols-2">
          {WORLDS.map((w) => {
            const unlocked = isWorldUnlocked(state, w.id);
            const done = isWorldDone(state, w.id);
            const p = worldProgress(state, w.id);
            const inner = (
              <>
                <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${w.gradient}`} />
                <div className="relative space-y-3">
                  <div className="flex items-start justify-between">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950/50 ${w.accent}`}><Icon name={unlocked ? w.icon : 'Lock'} className="h-6 w-6" /></div>
                    {done ? <Pill className="bg-emerald-500/20 text-emerald-200">✓ Completed</Pill> : unlocked ? <Pill className="bg-violet-500/20 text-violet-200">Unlocked</Pill> : <Pill className="bg-slate-800 text-slate-400">🔒 Locked</Pill>}
                  </div>
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-400">Phase {w.phase} · {w.tagline}</div>
                    <h2 className="text-lg font-bold text-white">{w.name}</h2>
                    <p className="mt-1 text-sm text-slate-300">{w.description}</p>
                  </div>
                  <div className="text-xs text-slate-400">Role: <span className="text-slate-200">{w.role}</span></div>
                  <ProgressBar value={p.ratio} size="sm" label={`${w.name} progress`} />
                  <div className="text-xs text-slate-400">{p.done}/{p.total} done {!unlocked && `· Finish Phase ${prerequisiteOf(w)?.phase} first`}</div>
                </div>
              </>
            );
            return unlocked ? (
              <Link key={w.id} to={`/world/${w.id}`} className="relative overflow-hidden rounded-2xl border border-slate-700/70 bg-slate-900/70 p-5 transition hover:-translate-y-0.5 hover:border-violet-500/60 focus-ring">{inner}</Link>
            ) : (
              <div key={w.id} className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/40 p-5 opacity-70" aria-disabled>{inner}</div>
            );
          })}
        </div>
        <Card className="h-fit p-5">
          <h2 className="mb-2 font-bold text-white">Progression Map</h2>
          <ProgressionMap state={state} compact />
        </Card>
      </div>
    </div>
  );
}

export function WorldOverview() {
  const { worldId } = useParams();
  const { state } = useGame();
  const w = WORLD_MAP[worldId as WorldId];
  if (!w) return <EmptyState icon="Map" title="World not found" body="The link may be wrong." action={<Link to="/worlds" className="text-cyan-300 underline">Back to Worlds</Link>} />;
  const unlocked = isWorldUnlocked(state, w.id);
  const lessons = lessonsOf(w.id);
  const mission = missionOf(w.id);
  const p = worldProgress(state, w.id);

  if (!unlocked)
    return (
      <EmptyState
        icon="Lock"
        title={`${w.name} is still locked`}
        body={`Finish all the lessons and the mission of Phase ${prerequisiteOf(w)?.phase} (${prerequisiteOf(w)?.name}) first. You can also turn on "Free Roam" in Settings if you want to explore.`}
        action={<Link to="/worlds" className="text-cyan-300 underline">Back to Worlds</Link>}
      />
    );

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <Link to="/worlds" className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-white focus-ring"><Icon name="ArrowLeft" className="h-4 w-4" /> Learning Worlds</Link>
      <Card className="relative overflow-hidden p-6 sm:p-8">
        <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${w.gradient}`} />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-slate-950/50 ${w.accent}`}><Icon name={w.icon} className="h-10 w-10" /></div>
          <div className="flex-1 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-300">Phase {w.phase} · {SKILL_LABELS[w.skill]}</div>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">{w.name}</h1>
            <p className="text-slate-300">{w.description}</p>
            <p className="text-sm text-slate-400">Your role here: <b className="text-white">{w.role}</b></p>
            <div className="flex items-center gap-3 pt-1">
              <ProgressBar value={p.ratio} className="max-w-xs" label="World progress" />
              <span className="text-sm text-slate-300">{p.done}/{p.total}</span>
            </div>
          </div>
        </div>
      </Card>

      <section aria-labelledby="lessons-h" className="space-y-3">
        <h2 id="lessons-h" className="text-lg font-bold text-white">Lessons</h2>
        <ol className="space-y-3">
          {lessons.map((l) => {
            const rec = state.lessons[l.id];
            const open = isLessonUnlocked(state, l);
            return (
              <li key={l.id}>
                <div className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center ${rec ? 'border-emerald-500/30 bg-emerald-500/5' : open ? 'border-violet-500/40 bg-slate-900/70' : 'border-slate-800 bg-slate-900/30 opacity-70'}`}>
                  <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-bold ${rec ? 'bg-emerald-500/20 text-emerald-300' : open ? 'bg-violet-500/20 text-violet-200' : 'bg-slate-800 text-slate-500'}`}>
                    {rec ? <Icon name="Check" className="h-5 w-5" /> : open ? l.order : <Icon name="Lock" className="h-5 w-5" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-white">{l.title}</div>
                    <div className="text-sm text-slate-400">{l.subtitle}</div>
                    <div className="mt-1 flex flex-wrap gap-3 text-xs text-slate-500">
                      <span>~{l.minutes} min</span>
                      <span>{l.xp} XP · {l.coins} coins</span>
                      <span>{l.challenges.length + 1} challenges + explain</span>
                      {rec && <span className="text-emerald-300">Best: {pct(rec.bestScore)}</span>}
                    </div>
                  </div>
                  {open ? (
                    <Link to={`/lesson/${l.id}`} className={`shrink-0 rounded-xl px-4 py-2 text-center text-sm font-semibold focus-ring ${rec ? 'border border-slate-600 bg-slate-800 text-slate-100 hover:bg-slate-700' : 'bg-gradient-to-r from-violet-500 to-indigo-500 text-white'}`}>
                      {rec ? 'Replay / Review' : 'Start'}
                    </Link>
                  ) : (
                    <span className="shrink-0 text-xs text-slate-500">Finish Lesson {l.order - 1} first</span>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {mission && (
        <section aria-labelledby="mission-h" className="space-y-3">
          <h2 id="mission-h" className="text-lg font-bold text-white">{mission.isFinal ? 'Final Assessment' : 'Final Mission of the Phase'}</h2>
          {(() => {
            const rec = state.missions[mission.id];
            const open = isMissionUnlocked(state, mission);
            return (
              <Card className={`relative overflow-hidden p-5 ${open ? '' : 'opacity-70'}`}>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-rose-500/10 via-transparent to-amber-500/10" />
                <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-200"><Icon name={open ? 'Swords' : 'Lock'} className="h-7 w-7" /></div>
                  <div className="flex-1">
                    <div className="font-bold text-white">{mission.title}</div>
                    <div className="text-sm text-slate-400">{mission.subtitle}</div>
                    <div className="mt-1 text-xs text-slate-500">{mission.tickets.length} ticket{mission.tickets.length > 1 ? 's' : ''} · up to {mission.xp} XP {rec && <span className="text-emerald-300">· Best: {pct(rec.bestScore)}</span>}</div>
                  </div>
                  {open ? (
                    <Link to={`/mission/${mission.id}`} className="rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 px-5 py-2.5 text-center text-sm font-semibold text-white focus-ring">{rec ? 'Replay mission' : 'Start mission'}</Link>
                  ) : (
                    <span className="text-xs text-slate-500">Unlocks once all the lessons here are finished.</span>
                  )}
                </div>
              </Card>
            );
          })()}
        </section>
      )}

      {topicsOf(w.id).length > 0 && (
        <section aria-labelledby="handbook-h" className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2 id="handbook-h" className="flex items-center gap-2 text-lg font-bold text-white"><Icon name="Library" className="h-5 w-5 text-cyan-300" /> Handbook: more you need to know</h2>
            <Link to="/hub" className="text-sm text-cyan-300 hover:underline focus-ring">Open Lesson Hub →</Link>
          </div>
          <p className="text-sm text-slate-400">Extra reading for this phase — no XP, read it anytime. Finished lessons are saved in the Lesson Hub too.</p>
          <ul className="grid gap-3 md:grid-cols-2">
            {topicsOf(w.id).map((t) => (
              <li key={t.id}>
                <Link to={`/hub/topic/${t.id}`} className="flex h-full gap-3 rounded-2xl border border-slate-700 bg-slate-900/60 p-4 transition hover:border-cyan-400/60 focus-ring">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-200"><Icon name={t.icon} className="h-5 w-5" /></div>
                  <div className="min-w-0">
                    <div className="font-semibold text-white">{t.title}</div>
                    <div className="mt-0.5 text-xs text-slate-400">{t.summary}</div>
                    <div className="mt-1 text-[11px] text-slate-500">~{t.minutes} min read</div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
