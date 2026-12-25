import type { CoreSkill, FinalReport, GameState, SkillId } from '../../types';
import { Card, ProgressBar } from '../../components/ui';
import { Icon } from '../../components/Icon';
import { SKILL_COLORS, SKILL_LABELS } from '../../data/worlds';
import { MISSIONS } from '../../data/content';
import { pct } from '../../utils/scoring';

export function readiness(overall: number): { label: string; tone: string; icon: string; text: string } {
  if (overall >= 0.85)
    return {
      label: 'OJT Ready — Excellent!',
      tone: 'from-emerald-400 to-cyan-400',
      icon: 'Crown',
      text: 'You are fully ready! You can investigate, use the right tools, verify fixes, and explain your reasoning. During OJT, keep up this systematic thinking and do not be shy about asking seniors questions.',
    };
  if (overall >= 0.7)
    return {
      label: 'Ready for OJT',
      tone: 'from-violet-400 to-cyan-400',
      icon: 'BadgeCheck',
      text: 'Your foundation is solid! You can already handle common support tickets. A few areas can still be strengthened — see "Concepts that need more practice" below and review those lessons before OJT.',
    };
  if (overall >= 0.55)
    return {
      label: 'Almost Ready',
      tone: 'from-amber-400 to-orange-400',
      icon: 'Target',
      text: 'You are close! You understand most of the concepts, but some skills still need practice. Replay the lessons for your weakest skill and try the final simulation again — you will see your score go up.',
    };
  return {
    label: 'Needs More Practice',
    tone: 'from-rose-400 to-amber-400',
    icon: 'Footprints',
    text: 'That is okay — what matters is that you now know where to focus. Review the lessons for your weakest skills, practice in the playgrounds, and try again. Every expert started as a beginner!',
  };
}

export function weakConcepts(s: GameState, limit = 6) {
  return Object.entries(s.concepts)
    .filter(([, c]) => c.attempts > 0)
    .map(([name, c]) => ({ name, skill: c.skill, avg: c.total / c.attempts, attempts: c.attempts }))
    .filter((c) => c.avg < 0.75)
    .sort((a, b) => a.avg - b.avg)
    .slice(0, limit);
}

const SKILL_ORDER: CoreSkill[] = ['troubleshooting', 'networking', 'sql', 'python', 'professional'];

export function PerformanceReport({ report, state }: { report: FinalReport; state: GameState }) {
  const r = readiness(report.overall);
  const ranked = [...SKILL_ORDER].sort((a, b) => report.skillScores[b] - report.skillScores[a]);
  const strongest = ranked.slice(0, 2);
  const weakest = ranked.slice(-2).reverse();
  const weak = weakConcepts(state);
  const missionsDone = MISSIONS.filter((m) => state.missions[m.id]).length;
  const lessonsDone = Object.keys(state.lessons).length;

  return (
    <div className="space-y-5">
      <Card className="relative overflow-hidden p-6 sm:p-8">
        <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${r.tone} opacity-10`} />
        <div className="relative flex flex-col items-center gap-6 sm:flex-row">
          <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
            <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
              <circle cx="50" cy="50" r="44" fill="none" stroke="rgb(30 41 59)" strokeWidth="10" />
              <circle cx="50" cy="50" r="44" fill="none" stroke="url(#rg)" strokeWidth="10" strokeLinecap="round" strokeDasharray={`${report.overall * 276.5} 276.5`} />
              <defs>
                <linearGradient id="rg" x1="0" x2="1">
                  <stop offset="0" stopColor="#a78bfa" />
                  <stop offset="1" stopColor="#22d3ee" />
                </linearGradient>
              </defs>
            </svg>
            <div className="text-center">
              <div className="text-3xl font-extrabold text-white">{pct(report.overall)}</div>
              <div className="text-xs text-slate-400">Overall score</div>
            </div>
          </div>
          <div className="flex-1 space-y-2 text-center sm:text-left">
            <div className="text-xs font-bold uppercase tracking-wider text-cyan-300">OJT Readiness Assessment</div>
            <h2 className={`inline-flex items-center gap-2 bg-gradient-to-r ${r.tone} bg-clip-text text-2xl font-extrabold text-transparent`}>
              <Icon name={r.icon} className="h-6 w-6 text-amber-300" /> {r.label}
            </h2>
            <p className="text-sm text-slate-300">{r.text}</p>
            <p className="text-xs text-slate-500">Completed on {new Date(report.completedAt).toLocaleString('en-PH')}</p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <MiniStat icon="Zap" label="Total XP" value={report.xpEarned.toLocaleString()} />
        <MiniStat icon="Swords" label="Missions completed" value={`${missionsDone}/${MISSIONS.length}`} />
        <MiniStat icon="BookOpen" label="Lessons completed" value={String(lessonsDone)} />
        <MiniStat icon="Ticket" label="Final tickets" value={String(report.ticketScores.length)} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="space-y-4 p-5">
          <h3 className="flex items-center gap-2 font-bold text-white"><Icon name="BarChart3" className="h-5 w-5 text-violet-300" /> Skills breakdown</h3>
          {SKILL_ORDER.map((k) => (
            <div key={k}>
              <div className="mb-1 flex justify-between text-sm"><span className="text-slate-200">{SKILL_LABELS[k]}</span><span className="font-mono text-slate-300">{pct(report.skillScores[k])}</span></div>
              <ProgressBar value={report.skillScores[k]} color={SKILL_COLORS[k]} label={`${SKILL_LABELS[k]} score`} />
            </div>
          ))}
        </Card>
        <Card className="space-y-4 p-5">
          <h3 className="flex items-center gap-2 font-bold text-white"><Icon name="Ticket" className="h-5 w-5 text-cyan-300" /> Ticket performance</h3>
          <ul className="space-y-2">
            {report.ticketScores.map((t) => (
              <li key={t.ticketId} className="flex items-center gap-3 rounded-lg bg-slate-900/50 p-2 text-sm">
                <Icon name={t.score >= 0.7 ? 'CheckCircle2' : 'AlertTriangle'} className={`h-4 w-4 shrink-0 ${t.score >= 0.7 ? 'text-emerald-300' : 'text-amber-300'}`} />
                <span className="flex-1 text-slate-200">{t.subject}</span>
                <span className="hidden text-xs text-slate-500 sm:inline">{SKILL_LABELS[t.skill]}</span>
                <span className="w-12 text-right font-mono text-slate-300">{pct(t.score)}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Card className="space-y-3 p-5">
          <h3 className="flex items-center gap-2 font-bold text-emerald-300"><Icon name="Star" className="h-5 w-5" /> Strongest skills</h3>
          {strongest.map((k) => (
            <p key={k} className="text-sm text-slate-300"><b className="text-white">{SKILL_LABELS[k]}</b> ({pct(report.skillScores[k])}) — {STRONG_TEXT[k]}</p>
          ))}
        </Card>
        <Card className="space-y-3 p-5">
          <h3 className="flex items-center gap-2 font-bold text-amber-300"><Icon name="Target" className="h-5 w-5" /> Weakest skills</h3>
          {weakest.map((k) => (
            <p key={k} className="text-sm text-slate-300"><b className="text-white">{SKILL_LABELS[k]}</b> ({pct(report.skillScores[k])}) — {WEAK_TEXT[k]}</p>
          ))}
        </Card>
      </div>

      <Card className="space-y-3 p-5">
        <h3 className="flex items-center gap-2 font-bold text-white"><Icon name="Brain" className="h-5 w-5 text-rose-300" /> Concepts that need more practice</h3>
        {weak.length ? (
          <ul className="grid gap-2 sm:grid-cols-2">
            {weak.map((c) => (
              <li key={c.name} className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900/50 p-2 text-sm">
                <span className="flex-1 text-slate-200">{c.name}</span>
                <span className="text-xs text-slate-500">{SKILL_LABELS[c.skill]}</span>
                <span className="font-mono text-xs text-amber-300">{pct(c.avg)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-emerald-300">None of your concepts are below 75% — great job! Keep practicing with the playgrounds and labs.</p>
        )}
      </Card>

      <Card className="p-5">
        <h3 className="mb-2 flex items-center gap-2 font-bold text-white"><Icon name="MessageCircle" className="h-5 w-5 text-violet-300" /> A message from Migs</h3>
        <p className="text-sm leading-relaxed text-slate-300">
          Congrats, apprentice! You finished your first "day" as an IT technician. Remember: in a real OJT, nobody expects you to know everything already. Supervisors look for someone who <b>asks good questions</b>, <b>investigates before acting</b>, <b>verifies the fix</b>, and <b>documents</b> the work — and you practiced all of that here. {report.overall >= 0.7 ? 'I am proud of you — you have got this!' : 'A little more practice and you will definitely have got this!'} 💪
        </p>
      </Card>
    </div>
  );
}

const STRONG_TEXT: Record<SkillId, string> = {
  troubleshooting: 'You are good at using evidence from Task Manager and Device Manager to find the root cause.',
  networking: 'You can test each layer of the network (IP, gateway, internet, DNS) with the right commands.',
  sql: 'You can turn a business question into the right SQL query and read the results correctly.',
  python: 'You can write a working script with conditions, loops, functions, and validation.',
  professional: 'You explain clearly and your approach to tickets is systematic.',
  qa: 'You design focused test cases, write reproducible bug reports, and automate checks that catch real regressions.',
};
const WEAK_TEXT: Record<SkillId, string> = {
  troubleshooting: 'Review the IT Support Office: Task Manager (sort by CPU/Memory/Disk), Device Manager, and the 7-step troubleshooting process.',
  networking: 'Review the Network Operations Center: APIPA (169.254.x.x), the default gateway, and the "ping IP vs ping name" test for DNS.',
  sql: 'Practice in the SQL Playground: WHERE, ORDER BY, JOIN, and GROUP BY. Always SELECT first before UPDATE/DELETE.',
  python: 'Practice in the Python Playground: functions with return, loops, and input validation with try/except.',
  professional: 'In your explanations, always mention the evidence, the cause, the fix, and how you verified it.',
  qa: 'Review the QA Testing Lab: boundary values, bug report structure, and web-first assertions (await expect(locator)...).',
};

function MiniStat({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <Card className="p-4">
      <Icon name={icon} className="h-5 w-5 text-cyan-300" />
      <div className="mt-2 text-2xl font-bold text-white">{value}</div>
      <div className="text-xs text-slate-400">{label}</div>
    </Card>
  );
}
