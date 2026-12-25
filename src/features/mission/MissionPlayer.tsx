import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { ChallengeResult, Evidence, ExplainResult, FinalReport, Mission, RewardSummary, SkillId, Ticket, TicketStage } from '../../types';
import { Blocks, RichText } from '../../components/RichText';
import { Button, Card, Pill, ProgressBar, SimBadge } from '../../components/ui';
import { Icon } from '../../components/Icon';
import { Confetti } from '../../components/CelebrationOverlay';
import { ChallengeView } from '../challenges/ChallengeView';
import { ExplainView } from '../challenges/ExplainView';
import { WidgetHost, widgetKey } from '../widgets/WidgetHost';
import { useGame } from '../../hooks/useGame';
import { WORLD_MAP, SKILL_LABELS } from '../../data/worlds';
import { ACHIEVEMENTS } from '../../data/progression';
import { activityScore, pct } from '../../utils/scoring';
import { PerformanceReport } from './PerformanceReport';
import { Stat } from '../lesson/LessonPlayer';

interface TicketOutcome {
  ticket: Ticket;
  challenges: ChallengeResult[];
  explains: ExplainResult[];
  score: number;
}

const PRIORITY_STYLE: Record<Ticket['priority'], string> = {
  Low: 'bg-slate-700 text-slate-200',
  Medium: 'bg-sky-500/20 text-sky-200',
  High: 'bg-amber-500/20 text-amber-200',
  Critical: 'bg-rose-500/25 text-rose-200',
};

export function MissionPlayer({ mission }: { mission: Mission }) {
  const [run, setRun] = useState(0);
  return <MissionRun key={mission.id + ':' + run} mission={mission} onReplay={() => setRun((r) => r + 1)} />;
}

function MissionRun({ mission, onReplay }: { mission: Mission; onReplay: () => void }) {
  const game = useGame();
  const world = WORLD_MAP[mission.worldId];
  const [started, setStarted] = useState(false);
  const [tIdx, setTIdx] = useState(0);
  const [outcomes, setOutcomes] = useState<TicketOutcome[]>([]);
  const [reward, setReward] = useState<RewardSummary | null>(null);
  const [report, setReport] = useState<FinalReport | null>(null);
  const [finalScore, setFinalScore] = useState(0);
  const completing = useRef(false);
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [tIdx, started, reward]);

  const ticket = mission.tickets[tIdx];

  const closeTicket = (o: TicketOutcome) => {
    const all = [...outcomes.filter((x) => x.ticket.id !== o.ticket.id), o];
    setOutcomes(all);
    if (tIdx + 1 < mission.tickets.length) {
      setTIdx(tIdx + 1);
      return;
    }
    if (completing.current) return;
    completing.current = true;
    const challenges = all.flatMap((x) => x.challenges);
    const explains = all.flatMap((x) => x.explains);
    const score = all.reduce((a, x) => a + x.score, 0) / all.length;
    setFinalScore(score);
    let fr: Omit<FinalReport, 'xpEarned' | 'completedAt'> | undefined;
    if (mission.isFinal) {
      const bySkill: Record<SkillId, number[]> = { professional: [], troubleshooting: [], networking: [], sql: [], python: [], qa: [] };
      for (const x of all) bySkill[x.ticket.skill].push(x.score);
      // Professional practice = quality of explanations and investigation across all tickets.
      const prof = [...explains.map((e) => e.score), ...challenges.filter((c) => c.concept === 'Evidence gathering').map((c) => c.score)];
      bySkill.professional.push(...prof);
      const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : score);
      fr = {
        overall: score,
        ticketScores: all.map((x) => ({ ticketId: x.ticket.id, subject: x.ticket.subject, skill: x.ticket.skill, score: x.score })),
        skillScores: {
          professional: avg(bySkill.professional),
          troubleshooting: avg(bySkill.troubleshooting),
          networking: avg(bySkill.networking),
          sql: avg(bySkill.sql),
          python: avg(bySkill.python),
        },
      };
    }
    const r = game.completeMission(mission, { challenges, explains, score }, fr);
    setReward(r);
    if (fr) setReport({ ...fr, completedAt: new Date().toISOString(), xpEarned: 0 });
  };

  // ---------- Completion ----------
  if (reward) {
    const shownReport = report ? { ...report, xpEarned: game.state.xp } : null;
    const achs = reward.achievements.map((id) => ACHIEVEMENTS.find((a) => a.id === id)).filter(Boolean);
    return (
      <div ref={topRef} className="relative mx-auto max-w-5xl scroll-mt-24 space-y-5">
        {game.state.settings.showCelebrations && <Confetti count={70} />}
        <Card className="anim-pop space-y-5 p-6 text-center sm:p-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-rose-500 text-white shadow-lg">
            <Icon name="Trophy" className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">{mission.isFinal ? 'Final Simulation Complete!' : 'Mission Complete!'}</h1>
            <p className="mt-1 text-slate-400">{mission.title}</p>
          </div>
          <div className="mx-auto grid max-w-lg grid-cols-3 gap-3">
            <Stat label="Score" value={pct(finalScore)} icon="Gauge" />
            <Stat label="XP" value={`+${reward.xp}`} icon="Zap" />
            <Stat label="Coins" value={`+${reward.coins}`} icon="Coins" />
          </div>
          {reward.isReplay && (
            <p className="mx-auto max-w-lg rounded-lg bg-slate-800/70 p-3 text-xs text-slate-300">
              {reward.xp > 0 ? 'Your score is higher this time — you earned extra XP for the improvement! 📈' : 'This is a replay — no extra XP because your best score did not go up (anti-farming). But it is still solid practice!'}
            </p>
          )}
          {achs.length > 0 && (
            <div className="mx-auto max-w-lg space-y-2">
              {achs.map((a) => a && (
                <div key={a.id} className="flex items-center gap-3 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-left">
                  <Icon name={a.icon} className="h-6 w-6 text-amber-300" />
                  <div><div className="font-semibold text-white">{a.title}</div><div className="text-xs text-slate-300">{a.description}</div></div>
                </div>
              ))}
            </div>
          )}
          <div className="mx-auto max-w-2xl text-left">
            <h2 className="mb-2 text-sm font-semibold text-white">Ticket summary</h2>
            <ul className="space-y-1.5">
              {outcomes.map((o) => (
                <li key={o.ticket.id} className="flex items-center gap-2 rounded-lg bg-slate-900/50 p-2 text-sm">
                  <span className="font-mono text-xs text-slate-500">{o.ticket.number}</span>
                  <span className="flex-1 text-slate-200">{o.ticket.subject}</span>
                  <span className="font-mono text-xs text-slate-300">{pct(o.score)}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            {mission.isFinal ? (
              <Link to="/report" className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-5 py-2.5 text-sm font-semibold text-white focus-ring"><Icon name="BarChart3" className="h-4 w-4" /> Full Skills Report</Link>
            ) : (
              <Link to="/worlds" className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-5 py-2.5 text-sm font-semibold text-white focus-ring"><Icon name="Map" className="h-4 w-4" /> View the World Map</Link>
            )}
            <Link to="/" className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-800/80 px-5 py-2.5 text-sm font-semibold text-slate-100 focus-ring"><Icon name="LayoutDashboard" className="h-4 w-4" /> Dashboard</Link>
            <Button variant="ghost" icon="RotateCcw" onClick={onReplay}>Replay mission</Button>
          </div>
        </Card>
        {shownReport && (
          <section aria-labelledby="perf-h" className="space-y-3">
            <h2 id="perf-h" className="text-xl font-bold text-white">📋 Performance Report</h2>
            <PerformanceReport report={shownReport} state={game.state} />
          </section>
        )}
      </div>
    );
  }

  // ---------- Briefing ----------
  if (!started) {
    return (
      <div ref={topRef} className="mx-auto max-w-4xl scroll-mt-24 space-y-5">
        <Link to={`/world/${world.id}`} className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-white focus-ring"><Icon name="ArrowLeft" className="h-4 w-4" /> {world.name}</Link>
        <Card className={`relative overflow-hidden p-6 sm:p-8`}>
          <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${world.gradient}`} />
          <div className="relative space-y-4">
            <Pill className="bg-rose-500/20 text-rose-200"><Icon name="Swords" className="h-3.5 w-3.5" /> {mission.isFinal ? 'Final Assessment' : `Phase ${world.phase} Mission`}</Pill>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">{mission.title}</h1>
            <p className="text-slate-300">{mission.subtitle}</p>
            <RichText text={mission.briefing} className="text-slate-200" />
            <div className="flex flex-wrap gap-3 text-sm text-slate-300">
              <span className="inline-flex items-center gap-1"><Icon name="Ticket" className="h-4 w-4 text-cyan-300" /> {mission.tickets.length} ticket{mission.tickets.length > 1 ? 's' : ''}</span>
              <span className="inline-flex items-center gap-1"><Icon name="Zap" className="h-4 w-4 text-violet-300" /> up to {mission.xp} XP</span>
              <span className="inline-flex items-center gap-1"><Icon name="Coins" className="h-4 w-4 text-amber-300" /> up to {mission.coins} coins</span>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="mb-3 font-semibold text-white">Ticket queue</h2>
          <ul className="space-y-2">
            {mission.tickets.map((t) => (
              <li key={t.id} className="flex flex-wrap items-center gap-2 rounded-lg bg-slate-900/50 p-3 text-sm">
                <span className="font-mono text-xs text-slate-500">{t.number}</span>
                <span className="flex-1 text-slate-200">{t.subject}</span>
                <span className={`rounded px-2 py-0.5 text-xs ${PRIORITY_STYLE[t.priority]}`}>{t.priority}</span>
                <span className="text-xs text-slate-500">{SKILL_LABELS[t.skill]}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 rounded-lg border border-slate-700 bg-slate-950/40 p-3 text-xs text-slate-400">
            <b className="text-slate-300">How it works:</b> For each ticket you investigate first (ask the user questions, inspect evidence with the tools), and only then can you diagnose. The Task Manager, Device Manager, and terminal are only <b>simulations</b>; SQL and Python <b>really run</b> in your browser. Your score is higher when you check the right evidence, make few mistakes, and explain clearly.
          </div>
          <div className="mt-4 flex justify-end">
            <Button size="lg" icon="Play" onClick={() => setStarted(true)}>Start the shift</Button>
          </div>
        </Card>
      </div>
    );
  }

  // ---------- Ticket ----------
  return (
    <div ref={topRef} className="mx-auto max-w-6xl scroll-mt-24 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Link to={`/world/${world.id}`} className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-white focus-ring"><Icon name="ArrowLeft" className="h-4 w-4" /> {mission.title}</Link>
        <span className="text-sm text-slate-400">Ticket {tIdx + 1} / {mission.tickets.length}</span>
      </div>
      <ProgressBar value={tIdx / mission.tickets.length} label="Mission progress" />
      <ol className="flex flex-wrap gap-1.5" aria-label="Ticket queue">
        {mission.tickets.map((t, i) => (
          <li key={t.id} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs ${i === tIdx ? 'bg-violet-500 text-white' : i < tIdx ? 'bg-emerald-500/15 text-emerald-300' : 'bg-slate-800 text-slate-500'}`} aria-current={i === tIdx ? 'step' : undefined}>
            <Icon name={i < tIdx ? 'CheckCircle2' : 'Ticket'} className="h-3.5 w-3.5" /> {t.number}
          </li>
        ))}
      </ol>
      <TicketRunner key={ticket.id} ticket={ticket} onClose={closeTicket} isLast={tIdx + 1 === mission.tickets.length} />
    </div>
  );
}

// ============================================================
function TicketRunner({ ticket, onClose, isLast }: { ticket: Ticket; onClose: (o: TicketOutcome) => void; isLast: boolean }) {
  const [sIdx, setSIdx] = useState(0);
  const [challenges, setChallenges] = useState<ChallengeResult[]>([]);
  const [explains, setExplains] = useState<ExplainResult[]>([]);
  const [stageDone, setStageDone] = useState(false);
  const [notes, setNotes] = useState<string[]>([]);
  const stage = ticket.stages[sIdx];
  const resolved = sIdx >= ticket.stages.length;

  const addNote = (n: string) => setNotes((ns) => (ns.includes(n) ? ns : [...ns, n]));
  const next = () => {
    setStageDone(false);
    setSIdx((i) => i + 1);
  };
  const score = activityScore(challenges, explains);

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="min-w-0 space-y-4">
        {/* ticket header */}
        <Card className="p-5">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-mono text-slate-400">{ticket.number}</span>
            <span className={`rounded px-2 py-0.5 ${PRIORITY_STYLE[ticket.priority]}`}>{ticket.priority}</span>
            <span className="text-slate-500">{SKILL_LABELS[ticket.skill]}</span>
          </div>
          <h2 className="mt-2 text-xl font-bold text-white">{ticket.subject}</h2>
          <div className="mt-3 flex gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-700 text-sm font-bold text-slate-100">{ticket.from.initials}</div>
            <div className="min-w-0 flex-1 rounded-2xl rounded-tl-sm bg-slate-800/70 p-3 text-sm">
              <div className="mb-1 text-xs text-slate-400"><b className="text-slate-200">{ticket.from.name}</b> · {ticket.from.dept}</div>
              <RichText text={ticket.report} className="text-slate-200" />
            </div>
          </div>
          <ol className="mt-4 flex flex-wrap gap-1.5" aria-label="Ticket stages">
            {ticket.stages.map((s, i) => (
              <li key={i} className={`rounded-md px-2 py-0.5 text-xs ${i === sIdx ? 'bg-cyan-500/20 text-cyan-200' : i < sIdx ? 'text-emerald-300' : 'text-slate-500'}`} aria-current={i === sIdx ? 'step' : undefined}>
                {i < sIdx ? '✓ ' : `${i + 1}. `}{s.title}
              </li>
            ))}
            <li className={`rounded-md px-2 py-0.5 text-xs ${resolved ? 'bg-emerald-500/20 text-emerald-200' : 'text-slate-500'}`}>Resolve</li>
          </ol>
        </Card>

        {!resolved && stage && (
          <Card className="p-5 sm:p-6">
            <h3 className="mb-3 flex items-center gap-2 text-lg font-bold text-white">
              <Icon name={stage.type === 'investigate' ? 'Search' : stage.type === 'explain' ? 'MessageSquareText' : 'Wrench'} className="h-5 w-5 text-cyan-300" /> {stage.title}
            </h3>
            {stage.type === 'investigate' && (
              <InvestigateStage
                key={sIdx}
                stage={stage}
                skill={ticket.skill}
                ticketId={ticket.id}
                onNote={addNote}
                onDone={(r) => {
                  setChallenges((c) => [...c, r]);
                  next();
                }}
              />
            )}
            {stage.type === 'challenge' && (
              <>
                <ChallengeView
                  key={stage.challenge.id}
                  challenge={stage.challenge}
                  label={stage.title}
                  onComplete={(r) => {
                    setChallenges((c) => [...c, r]);
                    setStageDone(true);
                  }}
                />
                <div className="mt-4 flex justify-end border-t border-slate-800 pt-4">
                  <Button iconRight="ArrowRight" disabled={!stageDone} onClick={next}>Next step</Button>
                </div>
              </>
            )}
            {stage.type === 'explain' && (
              <ExplainView
                key={sIdx}
                spec={stage.spec}
                onComplete={(r) => {
                  setExplains((e) => [...e, r]);
                  next();
                }}
              />
            )}
          </Card>
        )}

        {resolved && (
          <Card className="anim-pop space-y-4 p-6">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300"><Icon name="CheckCircle2" className="h-6 w-6" /></div>
              <div>
                <h3 className="text-lg font-bold text-white">Ticket resolved!</h3>
                <p className="text-sm text-slate-400">Ticket score: <b className="text-white">{pct(score)}</b></p>
              </div>
            </div>
            <div className="rounded-xl border border-slate-700 bg-slate-900/50 p-4 text-sm">
              <div className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-400">Resolution notes (documentation)</div>
              <RichText text={ticket.resolution} className="text-slate-200" />
            </div>
            <div className="flex justify-end">
              <Button variant="success" icon={isLast ? 'Trophy' : 'ArrowRight'} onClick={() => onClose({ ticket, challenges, explains, score })}>
                {isLast ? 'Close the ticket and finish the mission' : 'Close the ticket and take the next one'}
              </Button>
            </div>
          </Card>
        )}
      </div>

      {/* notes sidebar */}
      <aside className="space-y-3 lg:sticky lg:top-20 lg:self-start" aria-label="Investigation notes">
        <Card className="p-4">
          <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-white"><Icon name="ClipboardList" className="h-4 w-4 text-amber-300" /> Investigation notes</h3>
          {notes.length ? (
            <ul className="space-y-2">
              {notes.map((n, i) => (
                <li key={i} className="rounded-lg bg-slate-900/60 p-2 text-xs leading-relaxed text-slate-300"><RichText text={n} /></li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-500">No notes yet. Inspect evidence or ask the user — your findings will appear here.</p>
          )}
        </Card>
        <Card className="p-4 text-xs text-slate-400">
          <div className="mb-1 font-semibold text-slate-300">Score so far</div>
          <ProgressBar value={challenges.length || explains.length ? score : 0} size="sm" label="Ticket score" />
          <p className="mt-2">Your score is higher when the evidence you check is relevant, with few mistakes and few hints.</p>
        </Card>
      </aside>
    </div>
  );
}

// ============================================================
function InvestigateStage({
  stage,
  skill,
  ticketId,
  onNote,
  onDone,
}: {
  stage: Extract<TicketStage, { type: 'investigate' }>;
  skill: SkillId;
  ticketId: string;
  onNote: (n: string) => void;
  onDone: (r: ChallengeResult) => void;
}) {
  const game = useGame();
  const [inspected, setInspected] = useState<string[]>([]);
  const [asked, setAsked] = useState<string[]>([]);
  const [seen, setSeen] = useState<Record<string, string[]>>({});
  const [openId, setOpenId] = useState<string | null>(null);
  const reported = useRef(false);

  // Group widget evidence by widget instance — the tool is shared (e.g. one terminal for several findings).
  const groups = useMemo(() => {
    const m = new Map<string, Evidence[]>();
    for (const e of stage.evidence) if (e.widget) m.set(widgetKey(e.widget), [...(m.get(widgetKey(e.widget)) ?? []), e]);
    return m;
  }, [stage.evidence]);
  const openEv = stage.evidence.find((e) => e.id === openId) ?? null;
  const openKey = openEv?.widget ? widgetKey(openEv.widget) : null;

  const markInspected = (e: Evidence) => setInspected((xs) => (xs.includes(e.id) ? xs : [...xs, e.id]));

  // Record events from a shared widget; the effect below checks the evidence.
  const onWidgetEvent = (key: string) => (ev: string) => {
    setSeen((prev) => {
      const list = prev[key] ?? [];
      return list.includes(ev) ? prev : { ...prev, [key]: [...list, ev] };
    });
  };
  useEffect(() => {
    for (const [key, evs] of groups) {
      const list = seen[key] ?? [];
      for (const e of evs) {
        const req = e.inspectEvents ?? [];
        if (req.length && req.every((r) => list.includes(r))) markInspected(e);
      }
    }
  }, [seen, groups]);
  // Write the findings of newly inspected evidence into the notes.
  const noted = useRef<Set<string>>(new Set());
  useEffect(() => {
    for (const id of inspected) {
      if (noted.current.has(id)) continue;
      noted.current.add(id);
      const e = stage.evidence.find((x) => x.id === id);
      if (e?.note) onNote(`${e.relevant ? '🔎' : '➖'} **${e.label}:** ${e.note}`);
    }
  }, [inspected, stage.evidence, onNote]);
  const [opened, setOpened] = useState<string[]>([]);
  useEffect(() => {
    if (openKey && !opened.includes(openKey)) setOpened((o) => [...o, openKey]);
  }, [openKey, opened]);

  const relevantFound = inspected.filter((id) => stage.evidence.find((e) => e.id === id)?.relevant).length + asked.filter((id) => stage.questions?.find((q) => q.id === id)?.relevant).length;
  const noise = inspected.filter((id) => !stage.evidence.find((e) => e.id === id)?.relevant).length + asked.filter((id) => !stage.questions?.find((q) => q.id === id)?.relevant).length;
  const ready = relevantFound >= stage.minRelevant;

  const finish = () => {
    if (reported.current) return;
    reported.current = true;
    const totalRelevant = stage.evidence.filter((e) => e.relevant).length + (stage.questions ?? []).filter((q) => q.relevant).length;
    const thoroughness = Math.min(1, relevantFound / Math.max(stage.minRelevant, Math.ceil(totalRelevant * 0.75)));
    const s = Math.max(0.4, Math.min(1, 0.6 + 0.4 * thoroughness - 0.1 * noise));
    const r: ChallengeResult = { challengeId: `${ticketId}-investigate`, concept: 'Evidence gathering', skill, solved: true, wrong: noise, hints: 0, revealed: false, score: s };
    game.recordChallenge(r);
    onDone(r);
  };

  return (
    <div className="space-y-5">
      <RichText text={stage.prompt} className="text-slate-200" />

      {stage.questions && stage.questions.length > 0 && (
        <section className="space-y-2">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-200"><Icon name="MessageCircle" className="h-4 w-4 text-violet-300" /> Ask the user</h4>
          <ul className="space-y-2">
            {stage.questions.map((q) => {
              const on = asked.includes(q.id);
              return (
                <li key={q.id}>
                  <button
                    type="button"
                    disabled={on}
                    onClick={() => {
                      setAsked((a) => [...a, q.id]);
                      onNote(`${q.relevant ? '💬' : '➖'} **Question:** ${q.q} → ${q.answer}`);
                    }}
                    className={`w-full rounded-xl border p-3 text-left text-sm transition focus-ring ${on ? 'border-slate-700 bg-slate-900/40' : 'border-slate-700 bg-slate-900/70 hover:border-violet-400'}`}
                  >
                    <div className="font-medium text-slate-100">"{q.q}"</div>
                    {on && <div className="anim-up mt-1.5 text-slate-300">↳ {q.answer} {!q.relevant && <span className="text-xs text-amber-300">(Did not really help the diagnosis.)</span>}</div>}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="space-y-2">
        <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-200"><Icon name="Search" className="h-4 w-4 text-cyan-300" /> Evidence and tools</h4>
        <div className="grid gap-2 sm:grid-cols-2">
          {stage.evidence.map((e) => {
            const done = inspected.includes(e.id);
            const isOpen = openId === e.id;
            return (
              <button
                key={e.id}
                type="button"
                aria-expanded={isOpen}
                onClick={() => {
                  setOpenId(isOpen ? null : e.id);
                  if (!e.widget) markInspected(e);
                }}
                className={`flex items-center gap-3 rounded-xl border p-3 text-left text-sm transition focus-ring ${isOpen ? 'border-cyan-400 bg-cyan-500/10' : done ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-slate-700 bg-slate-900/60 hover:border-slate-500'}`}
              >
                <Icon name={e.icon} className="h-5 w-5 shrink-0 text-cyan-300" />
                <span className="flex-1 text-slate-100">{e.label}</span>
                {done ? <Icon name="CheckCircle2" className="h-4 w-4 text-emerald-300" /> : e.widget ? <span className="text-[10px] uppercase text-slate-500">tool</span> : null}
              </button>
            );
          })}
        </div>

        {openEv && !openEv.widget && (
          <div className="anim-up rounded-xl border border-slate-700 bg-slate-950/50 p-4 text-sm">
            {openEv.blocks ? <Blocks blocks={openEv.blocks} /> : <p className="text-slate-400">No details.</p>}
            {!openEv.relevant && <p className="mt-2 text-xs text-amber-300">This does not seem related to the problem. (Checking is fine, but a good technician focuses on relevant evidence.)</p>}
          </div>
        )}
        {openEv?.widget && openEv.inspectEvents && !inspected.includes(openEv.id) && (
          <p className="rounded-lg bg-cyan-500/10 p-2 text-xs text-cyan-100">
            <Icon name="Info" className="mr-1 inline h-4 w-4" /> Use the tool below to collect this evidence: <b>{openEv.label}</b>.
            {openKey && <> <SimBadge /></>}
          </p>
        )}
        {/* Shared widget instances — kept mounted so their state is not lost (e.g. terminal history). */}
        {[...groups.entries()].map(([key, evs]) => {
          const mounted = opened.includes(key) || openKey === key || evs.some((e) => inspected.includes(e.id));
          if (!mounted) return null;
          return (
            <div key={key} hidden={openKey !== key} className="anim-up">
              <WidgetHost spec={evs[0].widget!} onEvent={onWidgetEvent(key)} />
            </div>
          );
        })}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 pt-4">
        <div className="text-sm">
          <span className={ready ? 'text-emerald-300' : 'text-slate-400'}>
            Relevant findings: <b>{relevantFound}</b> / {stage.minRelevant} needed
          </span>
          {noise > 0 && <span className="ml-3 text-xs text-amber-300">({noise} not relevant)</span>}
        </div>
        <Button iconRight="ArrowRight" disabled={!ready} onClick={finish}>{ready ? 'Enough evidence — diagnose' : 'Not enough evidence yet'}</Button>
      </div>
    </div>
  );
}
