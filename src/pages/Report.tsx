import { Link } from 'react-router-dom';
import { useGame, skillMastery, worldProgress, isMissionUnlocked } from '../hooks/useGame';
import { Card, ProgressBar } from '../components/ui';
import { Icon } from '../components/Icon';
import { PerformanceReport, weakConcepts } from '../features/mission/PerformanceReport';
import { SKILL_COLORS, SKILL_LABELS, WORLDS } from '../data/worlds';
import { getMission } from '../data/content';
import { pct } from '../utils/scoring';
import type { SkillId } from '../types';

const SKILLS: SkillId[] = ['troubleshooting', 'networking', 'sql', 'python', 'qa', 'professional'];

export function ReportPage() {
  const { state } = useGame();
  const mastery = skillMastery(state);
  const weak = weakConcepts(state, 10);
  const strong = Object.entries(state.concepts)
    .filter(([, c]) => c.attempts > 0 && c.total / c.attempts >= 0.9)
    .map(([name, c]) => ({ name, skill: c.skill, avg: c.total / c.attempts }))
    .sort((a, b) => b.avg - a.avg)
    .slice(0, 8);
  const finalMission = getMission('mission-final')!;
  const finalOpen = isMissionUnlocked(state, finalMission);
  const anyData = Object.keys(state.concepts).length > 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">Skills and Progress Report</h1>
        <p className="mt-1 text-slate-400">Mastery is calculated from your real performance on challenges (mistakes, hints, and whether the answer was revealed) — not from the number of clicks.</p>
      </header>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="space-y-4 p-5">
          <h2 className="flex items-center gap-2 font-bold text-white"><Icon name="Brain" className="h-5 w-5 text-violet-300" /> Skill mastery</h2>
          {SKILLS.map((k) => {
            const m = mastery[k];
            return (
              <div key={k}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className="text-slate-200">{SKILL_LABELS[k]}</span>
                  <span className="font-mono text-slate-400">{m === null ? 'no data yet' : pct(m)}</span>
                </div>
                <ProgressBar value={m ?? 0} color={SKILL_COLORS[k]} label={`${SKILL_LABELS[k]} mastery`} />
              </div>
            );
          })}
        </Card>
        <Card className="space-y-4 p-5">
          <h2 className="flex items-center gap-2 font-bold text-white"><Icon name="Map" className="h-5 w-5 text-cyan-300" /> Progress per phase</h2>
          {WORLDS.map((w) => {
            const p = worldProgress(state, w.id);
            return (
              <div key={w.id}>
                <div className="mb-1 flex justify-between text-sm"><span className="text-slate-200">Phase {w.phase}: {w.name}</span><span className="text-slate-400">{p.done}/{p.total}</span></div>
                <ProgressBar value={p.ratio} size="sm" label={`${w.name} progress`} />
              </div>
            );
          })}
        </Card>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-3 flex items-center gap-2 font-bold text-amber-300"><Icon name="Target" className="h-5 w-5" /> Needs more practice</h2>
          {!anyData ? (
            <p className="text-sm text-slate-400">No data yet. Complete a few lessons to see the analysis here.</p>
          ) : weak.length ? (
            <ul className="space-y-2">
              {weak.map((c) => (
                <li key={c.name} className="flex items-center gap-2 text-sm">
                  <span className="flex-1 text-slate-200">{c.name}</span>
                  <span className="text-xs text-slate-500">{SKILL_LABELS[c.skill]}</span>
                  <span className="w-12 text-right font-mono text-xs text-amber-300">{pct(c.avg)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-emerald-300">No concepts below 75%. Great job! 🎉</p>
          )}
        </Card>
        <Card className="p-5">
          <h2 className="mb-3 flex items-center gap-2 font-bold text-emerald-300"><Icon name="Star" className="h-5 w-5" /> Strongest concepts</h2>
          {strong.length ? (
            <ul className="space-y-2">
              {strong.map((c) => (
                <li key={c.name} className="flex items-center gap-2 text-sm">
                  <span className="flex-1 text-slate-200">{c.name}</span>
                  <span className="text-xs text-slate-500">{SKILL_LABELS[c.skill]}</span>
                  <span className="w-12 text-right font-mono text-xs text-emerald-300">{pct(c.avg)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-400">Concepts where you scored 90% or higher will appear here.</p>
          )}
        </Card>
      </div>

      <section aria-labelledby="final-h" className="space-y-3">
        <h2 id="final-h" className="text-xl font-bold text-white">Final Evaluation — OJT Readiness</h2>
        {state.finalReport ? (
          <>
            <p className="text-sm text-slate-400">This is your best result in the Final IT Support Simulation.</p>
            <PerformanceReport report={state.finalReport} state={state} />
          </>
        ) : (
          <Card className="flex flex-col items-center gap-3 p-8 text-center">
            <Icon name="GraduationCap" className="h-10 w-10 text-violet-300" />
            <p className="max-w-lg text-slate-300">The full performance report and OJT readiness assessment will appear here once you finish the <b>Final IT Support Simulation</b> (Phase 6: Your First Day as an IT Technician).</p>
            {finalOpen ? (
              <Link to={`/mission/${finalMission.id}`} className="rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 px-5 py-2.5 text-sm font-semibold text-white focus-ring">Start the Final Simulation</Link>
            ) : (
              <Link to="/worlds" className="rounded-xl border border-slate-600 bg-slate-800 px-5 py-2.5 text-sm font-semibold text-slate-100 focus-ring">Continue the learning path</Link>
            )}
          </Card>
        )}
      </section>
    </div>
  );
}
