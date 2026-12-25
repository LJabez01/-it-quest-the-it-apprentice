import { Link } from 'react-router-dom';
import { useGame, nextActivity, overallProgress, worldProgress, isMissionUnlocked, isWorldUnlocked } from '../hooks/useGame';
import { Button, Card, ProgressBar } from '../components/ui';
import { Icon } from '../components/Icon';
import { ProgressionMap } from '../components/ProgressionMap';
import { avatarEmoji } from '../components/Layout';
import { ACHIEVEMENTS, levelProgress, levelTitle } from '../data/progression';
import { WORLDS, WORLD_MAP, prerequisiteOf } from '../data/worlds';
import { MISSIONS, lessonsOf } from '../data/content';
import { timeAgo } from '../utils/date';
import { pct } from '../utils/scoring';

export function Dashboard() {
  const { state, level, claimDaily } = useGame();
  const next = nextActivity(state);
  const overall = overallProgress(state);
  const lp = levelProgress(state.xp);
  const recent = state.log.filter((l) => l.kind === 'lesson' || l.kind === 'mission').slice(0, 5);
  const unlockedAch = ACHIEVEMENTS.filter((a) => state.achievements[a.id]);
  const latestAch = [...unlockedAch].sort((a, b) => (state.achievements[b.id] > state.achievements[a.id] ? 1 : -1)).slice(0, 4);
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-6">
      <h1 className="sr-only">Dashboard</h1>
      {/* HERO */}
      <Card className="relative overflow-hidden p-5 sm:p-7">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-violet-600/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-cyan-500/15 blur-3xl" />
        <div className="relative flex flex-col gap-6 xl:flex-row xl:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-slate-800 text-5xl ring-4 ring-violet-500/40" aria-hidden>{avatarEmoji(state.avatar)}</div>
            <div className="min-w-0">
              <p className="text-sm text-slate-400">{greet},</p>
              <p className="truncate text-2xl font-extrabold text-white sm:text-3xl">{state.playerName || 'Apprentice'}!</p>
              <p className="text-sm font-medium text-violet-300">Level {level} · {levelTitle(level)}</p>
            </div>
          </div>
          <div className="min-w-0 flex-1 space-y-2 xl:px-4">
            <div className="flex justify-between text-xs text-slate-400">
              <span>{lp.current} / {lp.needed} XP</span>
              <span>{lp.needed - lp.current} XP to Level {level + 1}</span>
            </div>
            <ProgressBar value={lp.ratio} label="XP to the next level" />
            <div className="flex flex-wrap gap-2 pt-1 text-sm">
              <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/15 px-3 py-1 font-semibold text-violet-200"><Icon name="Zap" className="h-4 w-4" /> {state.xp.toLocaleString()} XP</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 font-semibold text-amber-300"><Icon name="Coins" className="h-4 w-4" /> {state.coins} coins</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/15 px-3 py-1 font-semibold text-orange-300"><Icon name="Flame" className="h-4 w-4" /> {state.streak.current}-day streak</span>
            </div>
          </div>
          <div className="xl:w-64">
            {next ? (
              <Link
                to={next.kind === 'lesson' ? `/lesson/${next.lesson.id}` : `/mission/${next.mission.id}`}
                className="group block rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 p-4 text-white shadow-xl shadow-violet-900/50 transition hover:from-violet-400 hover:to-indigo-500 focus-ring"
              >
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-100"><Icon name="Play" className="h-4 w-4" /> Continue Learning</div>
                <div className="mt-1 font-semibold leading-snug">{next.kind === 'lesson' ? next.lesson.title : next.mission.title}</div>
                <div className="mt-1 text-xs text-violet-100/80">
                  {next.kind === 'lesson' ? `${WORLD_MAP[next.lesson.worldId].name} · Lesson ${next.lesson.order}` : `${WORLD_MAP[next.mission.worldId].name} · Mission`}
                </div>
              </Link>
            ) : (
              <Link to="/report" className="block rounded-2xl bg-gradient-to-br from-emerald-500 to-cyan-600 p-4 text-white shadow-xl focus-ring">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider"><Icon name="Crown" className="h-4 w-4" /> All done!</div>
                <div className="mt-1 font-semibold">View your OJT Readiness Report</div>
              </Link>
            )}
          </div>
        </div>
      </Card>

      {/* STATS */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon="Target" label="Overall progress" value={pct(overall.ratio)} sub={`${overall.done}/${overall.total} lessons and missions`} />
        <StatCard icon="Star" label="Level" value={String(level)} sub={levelTitle(level)} />
        <StatCard icon="Flame" label="Streak" value={`${state.streak.current} ${state.streak.current === 1 ? 'day' : 'days'}`} sub={`Longest: ${state.streak.longest} ${state.streak.longest === 1 ? 'day' : 'days'}`} />
        <StatCard icon="Award" label="Achievements" value={`${unlockedAch.length}/${ACHIEVEMENTS.length}`} sub="badges unlocked" />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-6">
          {/* PHASE PROGRESS */}
          <Card className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold text-white"><Icon name="BarChart3" className="h-5 w-5 text-cyan-300" /> Progress across the 6 Phases</h2>
              <Link to="/worlds" className="text-sm text-cyan-300 hover:underline focus-ring">All worlds →</Link>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {WORLDS.map((w) => {
                const p = worldProgress(state, w.id);
                const unlocked = isWorldUnlocked(state, w.id);
                return (
                  <li key={w.id}>
                    <Link
                      to={unlocked ? `/world/${w.id}` : '#'}
                      onClick={(e) => !unlocked && e.preventDefault()}
                      aria-disabled={!unlocked}
                      className={`flex items-center gap-3 rounded-xl border p-3 transition focus-ring ${unlocked ? 'border-slate-700 bg-slate-900/50 hover:border-violet-500/60' : 'cursor-not-allowed border-slate-800 bg-slate-900/30 opacity-60'}`}
                    >
                      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${w.gradient} ${w.accent}`}><Icon name={unlocked ? w.icon : 'Lock'} className="h-5 w-5" /></div>
                      <div className="min-w-0 flex-1">
                        <div className="flex justify-between text-sm"><span className="truncate font-medium text-white">P{w.phase}: {w.name}</span><span className="text-xs text-slate-400">{p.done}/{p.total}</span></div>
                        <ProgressBar value={p.ratio} size="sm" className="mt-1.5" label={`${w.name} progress`} color={p.ratio >= 1 ? 'from-emerald-400 to-emerald-300' : undefined} />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Card>

          {/* MISSIONS */}
          <Card className="p-5">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-white"><Icon name="Swords" className="h-5 w-5 text-rose-300" /> Missions</h2>
            <ul className="space-y-2">
              {MISSIONS.map((m) => {
                const done = !!state.missions[m.id];
                const open = isMissionUnlocked(state, m);
                const w = WORLD_MAP[m.worldId];
                const left = lessonsOf(m.worldId).filter((l) => !state.lessons[l.id]).length;
                return (
                  <li key={m.id} className={`flex flex-wrap items-center gap-3 rounded-xl border p-3 ${done ? 'border-emerald-500/30 bg-emerald-500/5' : open ? 'border-violet-500/40 bg-violet-500/5' : 'border-slate-800 bg-slate-900/30'}`}>
                    <Icon name={done ? 'CheckCircle2' : open ? 'Swords' : 'Lock'} className={`h-5 w-5 shrink-0 ${done ? 'text-emerald-300' : open ? 'text-violet-300' : 'text-slate-600'}`} />
                    <div className="min-w-0 flex-1">
                      <div className={`text-sm font-medium ${open || done ? 'text-white' : 'text-slate-500'}`}>{m.title}</div>
                      <div className="text-xs text-slate-500">
                        Phase {w.phase} · {m.tickets.length} ticket{m.tickets.length > 1 ? 's' : ''} ·{' '}
                        {done ? `Best: ${pct(state.missions[m.id].bestScore)}` : open ? 'Available now!' : !isWorldUnlocked(state, m.worldId) ? `Locked — finish Phase ${prerequisiteOf(w)?.phase} first` : `Locked — ${left} more ${left === 1 ? 'lesson' : 'lessons'} in ${w.name}`}
                      </div>
                    </div>
                    {(open || done) && (
                      <Link to={`/mission/${m.id}`} className={`rounded-lg px-3 py-1.5 text-xs font-semibold focus-ring ${done ? 'bg-slate-800 text-slate-200 hover:bg-slate-700' : 'bg-violet-500 text-white hover:bg-violet-400'}`}>
                        {done ? 'Replay' : 'Start'}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </Card>

          {/* MAP */}
          <Card className="p-5">
            <h2 className="mb-2 flex items-center gap-2 text-lg font-bold text-white"><Icon name="Map" className="h-5 w-5 text-violet-300" /> Learning Path</h2>
            <ProgressionMap state={state} />
          </Card>
        </div>

        <div className="space-y-6">
          {/* DAILY */}
          <Card className="p-5">
            <h2 className="mb-1 flex items-center gap-2 text-lg font-bold text-white"><Icon name="CalendarCheck" className="h-5 w-5 text-emerald-300" /> Daily Missions</h2>
            <p className="mb-3 text-xs text-slate-400">Resets every day. Based on real learning activity — not just clicking.</p>
            <ul className="space-y-3">
              {state.daily.missions.map((d) => {
                const complete = d.progress >= d.target;
                return (
                  <li key={d.id} className="rounded-xl border border-slate-700 bg-slate-900/50 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="text-sm text-slate-100">{d.title}</div>
                      <div className="shrink-0 text-xs text-slate-400">{Math.min(d.progress, d.target)}/{d.target}</div>
                    </div>
                    <ProgressBar value={d.progress / d.target} size="sm" className="mt-2" label={d.title} color={complete ? 'from-emerald-400 to-teal-300' : undefined} />
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-xs text-slate-400">+{d.rewardXp} XP · +{d.rewardCoins} coins</span>
                      {d.claimed ? (
                        <span className="text-xs font-semibold text-emerald-300">✓ Claimed</span>
                      ) : (
                        <Button size="sm" variant={complete ? 'success' : 'secondary'} disabled={!complete} onClick={() => claimDaily(d.id)} icon="Gift">
                          Claim
                        </Button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </Card>

          {/* RECENT */}
          <Card className="p-5">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-white"><Icon name="History" className="h-5 w-5 text-sky-300" /> Recently completed</h2>
            {recent.length ? (
              <ul className="space-y-2">
                {recent.map((r, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm">
                    <Icon name={r.kind === 'mission' ? 'Swords' : 'BookOpen'} className="h-4 w-4 shrink-0 text-slate-400" />
                    <span className="min-w-0 flex-1 truncate text-slate-200">{r.title}</span>
                    <span className="shrink-0 text-xs text-slate-500">{r.xp > 0 ? `+${r.xp} XP · ` : ''}{timeAgo(r.at)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-400">Nothing yet. Start the first lesson at IT Quest HQ! 🚀</p>
            )}
          </Card>

          {/* ACHIEVEMENTS */}
          <Card className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold text-white"><Icon name="Award" className="h-5 w-5 text-amber-300" /> Badges</h2>
              <Link to="/achievements" className="text-sm text-cyan-300 hover:underline focus-ring">All →</Link>
            </div>
            {latestAch.length ? (
              <ul className="grid grid-cols-2 gap-2">
                {latestAch.map((a) => (
                  <li key={a.id} className="flex items-center gap-2 rounded-xl border border-amber-500/20 bg-amber-500/5 p-2">
                    <Icon name={a.icon} className="h-5 w-5 shrink-0 text-amber-300" />
                    <span className="text-xs font-medium text-slate-200">{a.title}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-400">No badges yet. Finish the first lesson to earn the "First Steps" badge!</p>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, sub }: { icon: string; label: string; value: string; sub: string }) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 text-xs text-slate-400"><Icon name={icon} className="h-4 w-4 text-cyan-300" /> {label}</div>
      <div className="mt-1 text-2xl font-bold text-white">{value}</div>
      <div className="truncate text-xs text-slate-500">{sub}</div>
    </Card>
  );
}
