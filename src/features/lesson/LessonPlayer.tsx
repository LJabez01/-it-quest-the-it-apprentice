import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import type { ChallengeResult, ExplainResult, Lesson, RewardSummary } from '../../types';
import { Blocks, RichText } from '../../components/RichText';
import { Button, Card, ConfirmDialog, ProgressBar, SimBadge } from '../../components/ui';
import { Icon } from '../../components/Icon';
import { Confetti } from '../../components/CelebrationOverlay';
import { ChallengeView } from '../challenges/ChallengeView';
import { ExplainView } from '../challenges/ExplainView';
import { WidgetHost } from '../widgets/WidgetHost';
import { useGame, isMissionUnlocked, isLessonUnlocked } from '../../hooks/useGame';
import { lessonsOf, missionOf } from '../../data/content';
import { WORLD_MAP } from '../../data/worlds';
import { ACHIEVEMENTS } from '../../data/progression';
import { activityScore, pct } from '../../utils/scoring';
import { notesFor } from '../../data/handbook';

const STEPS = [
  { key: 'scenario', label: 'Scenario', icon: 'MessageCircle' },
  { key: 'explore', label: 'Explore', icon: 'Search' },
  { key: 'understand', label: 'Understand', icon: 'BookOpen' },
  { key: 'experiment', label: 'Experiment', icon: 'FlaskConical' },
  { key: 'challenge', label: 'Challenge', icon: 'Swords' },
  { key: 'explain', label: 'Explain', icon: 'MessageSquareText' },
  { key: 'feedback', label: 'Feedback', icon: 'ClipboardList' },
  { key: 'apply', label: 'Apply', icon: 'Target' },
] as const;

const SIM_WIDGETS = new Set(['task-manager', 'device-manager', 'update-center', 'support-chat', 'terminal', 'network-builder']);

export function LessonPlayer({ lesson }: { lesson: Lesson }) {
  const [run, setRun] = useState(0);
  return <LessonRun key={lesson.id + ':' + run} lesson={lesson} onReplay={() => setRun((r) => r + 1)} />;
}

function LessonRun({ lesson, onReplay }: { lesson: Lesson; onReplay: () => void }) {
  const game = useGame();
  const world = WORLD_MAP[lesson.worldId];
  const [step, setStep] = useState(0);
  const [exploreChoice, setExploreChoice] = useState<string | null>(null);
  const [firstGuess, setFirstGuess] = useState<string | null>(null);
  const [goalsHit, setGoalsHit] = useState<string[]>([]);
  const [skipAsk, setSkipAsk] = useState(false);
  const [chIdx, setChIdx] = useState(0);
  const [chResults, setChResults] = useState<ChallengeResult[]>([]);
  const [explainRes, setExplainRes] = useState<ExplainResult | null>(null);
  const [applyRes, setApplyRes] = useState<ChallengeResult | null>(null);
  const [reward, setReward] = useState<RewardSummary | null>(null);
  const [finalScore, setFinalScore] = useState(0);
  const topRef = useRef<HTMLDivElement>(null);
  const completing = useRef(false);

  useEffect(() => {
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [step, chIdx, reward]);

  const go = (n: number) => setStep(n);
  const onEvent = (e: string) => {
    if (lesson.experiment.goals.some((g) => g.event === e)) setGoalsHit((h) => (h.includes(e) ? h : [...h, e]));
  };
  const allGoals = lesson.experiment.goals.every((g) => goalsHit.includes(g.event));

  const finish = () => {
    if (completing.current || !applyRes || !explainRes) return;
    completing.current = true;
    const challenges = [...chResults, applyRes];
    const score = activityScore(challenges, [explainRes]);
    setFinalScore(score);
    setReward(game.completeLesson(lesson, { challenges, explains: [explainRes], score }));
  };

  if (reward) return <LessonComplete lesson={lesson} reward={reward} score={finalScore} onReplay={onReplay} />;

  const progress = (step + (step === 4 ? chIdx / Math.max(1, lesson.challenges.length) : 0)) / STEPS.length;

  return (
    <div ref={topRef} className="mx-auto max-w-4xl scroll-mt-24 space-y-5">
      <div className="flex flex-wrap items-center gap-2 text-sm text-slate-400">
        <Link to={`/world/${world.id}`} className="inline-flex items-center gap-1 rounded hover:text-white focus-ring"><Icon name="ArrowLeft" className="h-4 w-4" /> {world.name}</Link>
        <span>/</span>
        <span className="text-slate-300">Lesson {lesson.order}</span>
      </div>
      <header className="space-y-2">
        <h1 className="text-2xl font-bold text-white sm:text-3xl">{lesson.title}</h1>
        <p className="text-slate-400">{lesson.subtitle}</p>
      </header>

      {/* stepper */}
      <nav aria-label="Lesson steps" className="space-y-2">
        <ProgressBar value={progress} size="sm" label="Lesson progress" />
        <ol className="flex flex-wrap gap-1.5">
          {STEPS.map((s, i) => (
            <li key={s.key}>
              <span
                aria-current={i === step ? 'step' : undefined}
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${i === step ? 'bg-violet-500 text-white' : i < step ? 'bg-emerald-500/15 text-emerald-300' : 'bg-slate-800 text-slate-500'}`}
              >
                <Icon name={i < step ? 'Check' : s.icon} className="h-3.5 w-3.5" />
                <span className={i === step ? '' : 'hidden sm:inline'}>{i + 1}. {s.label}</span>
              </span>
            </li>
          ))}
        </ol>
      </nav>

      <Card className="p-5 sm:p-7">
        {/* 1. SCENARIO */}
        {step === 0 && (
          <div className="anim-up space-y-5">
            <StepTitle icon="MessageCircle" title="Scenario" sub="Here is the situation at work" />
            <div className="flex gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-500 text-lg font-bold text-white">{lesson.scenario.speaker.split(' ').map((w) => w[0]).slice(0, 2).join('')}</div>
              <div className="flex-1 rounded-2xl rounded-tl-sm border border-slate-700 bg-slate-800/60 p-4">
                <div className="mb-1 text-sm"><b className="text-white">{lesson.scenario.speaker}</b> <span className="text-slate-400">· {lesson.scenario.role}</span></div>
                <RichText text={lesson.scenario.text} className="text-slate-200" />
              </div>
            </div>
            {lesson.scenario.blocks && <Blocks blocks={lesson.scenario.blocks} />}
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1"><Icon name="History" className="h-4 w-4" /> ~{lesson.minutes} min</span>
              <span className="inline-flex items-center gap-1"><Icon name="Zap" className="h-4 w-4 text-violet-300" /> up to {lesson.xp} XP</span>
              <span className="inline-flex items-center gap-1"><Icon name="Coins" className="h-4 w-4 text-amber-300" /> up to {lesson.coins} coins</span>
            </div>
            <NextBar onNext={() => go(1)} label="Okay, let's take a look" />
          </div>
        )}

        {/* 2. EXPLORE */}
        {step === 1 && (
          <div className="anim-up space-y-4">
            <StepTitle icon="Search" title="Explore" sub="Make an initial guess first — there is no penalty here" />
            <RichText text={lesson.explore.prompt} className="text-base text-slate-100" />
            <div className="space-y-2" role="radiogroup" aria-label="Initial guess">
              {lesson.explore.options.map((o) => {
                const on = exploreChoice === o.id;
                return (
                  <button
                    key={o.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => {
                      setExploreChoice(o.id);
                      if (!firstGuess) setFirstGuess(o.id);
                    }}
                    className={`w-full rounded-xl border p-3 text-left text-sm transition focus-ring ${on ? 'border-violet-400 bg-violet-500/15 text-white' : 'border-slate-700 bg-slate-900/60 hover:border-slate-500'}`}
                  >
                    <RichText text={o.text} />
                    {on && (
                      <div className={`anim-up mt-2 flex gap-2 rounded-lg p-2 text-xs ${o.correct ? 'bg-emerald-500/15 text-emerald-100' : 'bg-sky-500/10 text-sky-100'}`}>
                        <Icon name={o.correct ? 'CheckCircle2' : 'Lightbulb'} className="h-4 w-4 shrink-0" />
                        <span>{o.reply}</span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-slate-500">You can try other answers to see the reply. We will come back to your first guess in the Feedback step.</p>
            <NextBar onBack={() => go(0)} onNext={() => go(2)} disabled={!exploreChoice} label="Let's find out why" />
          </div>
        )}

        {/* 3. UNDERSTAND */}
        {step === 2 && (
          <div className="anim-up space-y-4">
            <StepTitle icon="BookOpen" title="Understand" sub="The concept, in plain language" />
            <Blocks blocks={lesson.understand} />
            <DeepDive lessonId={lesson.id} />
            <NextBar onBack={() => go(1)} onNext={() => go(3)} label="Let's try it" />
          </div>
        )}

        {/* 4. EXPERIMENT */}
        {step === 3 && (
          <div className="anim-up space-y-4">
            <StepTitle icon="FlaskConical" title="Experiment" sub="Hands-on — play with the tool" />
            <RichText text={lesson.experiment.intro} />
            {SIM_WIDGETS.has(lesson.experiment.widget.id) && <p className="text-xs text-slate-400"><SimBadge /> This tool is only a simulation for practice — it does not change anything on your real computer or network.</p>}
            <div className="rounded-xl border border-slate-700/60 bg-slate-950/40 p-3">
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Experiment goals</h3>
              <ul className="space-y-1.5">
                {lesson.experiment.goals.map((g) => {
                  const hit = goalsHit.includes(g.event);
                  return (
                    <li key={g.event} className={`flex items-center gap-2 text-sm ${hit ? 'text-emerald-300' : 'text-slate-300'}`}>
                      <Icon name={hit ? 'CheckCircle2' : 'Target'} className="h-4 w-4 shrink-0" /> {g.label}
                    </li>
                  );
                })}
              </ul>
            </div>
            <WidgetHost spec={lesson.experiment.widget} onEvent={onEvent} />
            {allGoals && <p className="anim-up rounded-lg bg-emerald-500/10 p-2 text-sm text-emerald-200" role="status">✅ You finished all the experiment goals! On to the challenge.</p>}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-4">
              <Button variant="ghost" icon="ArrowLeft" onClick={() => go(2)}>Back</Button>
              <div className="flex flex-wrap gap-2">
                {!allGoals && <Button variant="ghost" size="sm" onClick={() => setSkipAsk(true)}>Skip</Button>}
                <Button iconRight="ArrowRight" onClick={() => go(4)} disabled={!allGoals}>Go to Challenge</Button>
              </div>
            </div>
            <ConfirmDialog
              open={skipAsk}
              title="Skip the experiment?"
              message="Your score will not be reduced, but hands-on practice is where you really learn. Are you sure you want to skip it?"
              confirmLabel="Yes, skip it"
              cancelLabel="Back to the experiment"
              onConfirm={() => {
                setSkipAsk(false);
                go(4);
              }}
              onCancel={() => setSkipAsk(false)}
            />
          </div>
        )}

        {/* 5. CHALLENGE */}
        {step === 4 && (
          <div className="anim-up space-y-4">
            <StepTitle icon="Swords" title={`Challenge ${Math.min(chIdx + 1, lesson.challenges.length)} / ${lesson.challenges.length}`} sub="A practical problem — hints are available if you need them" />
            {chIdx < lesson.challenges.length ? (
              <ChallengeView
                key={lesson.challenges[chIdx].id}
                challenge={lesson.challenges[chIdx]}
                onComplete={(r) => setChResults((rs) => (rs.some((x) => x.challengeId === r.challengeId) ? rs : [...rs, r]))}
              />
            ) : null}
            <div className="flex justify-end border-t border-slate-800 pt-4">
              <Button
                iconRight="ArrowRight"
                disabled={!chResults.some((r) => r.challengeId === lesson.challenges[chIdx]?.id)}
                onClick={() => (chIdx + 1 < lesson.challenges.length ? setChIdx(chIdx + 1) : go(5))}
              >
                {chIdx + 1 < lesson.challenges.length ? 'Next challenge' : 'Now explain it'}
              </Button>
            </div>
          </div>
        )}

        {/* 6. EXPLAIN */}
        {step === 5 && (
          <div className="anim-up space-y-4">
            <StepTitle icon="MessageSquareText" title="Explain" sub="If you can explain it, you truly understand it" />
            <ExplainView
              spec={lesson.explain}
              onComplete={(r) => {
                setExplainRes(r);
                go(6);
              }}
            />
          </div>
        )}

        {/* 7. FEEDBACK */}
        {step === 6 && explainRes && (
          <div className="anim-up space-y-4">
            <StepTitle icon="ClipboardList" title="Feedback" sub="Let's see where you are strong and where you can still improve" />
            <FeedbackPanel lesson={lesson} firstGuess={firstGuess} results={chResults} explain={explainRes} />
            <NextBar onNext={() => go(7)} label="Final test: Apply" />
          </div>
        )}

        {/* 8. APPLY */}
        {step === 7 && (
          <div className="anim-up space-y-4">
            <StepTitle icon="Target" title="Apply" sub="A new scenario — can you transfer what you learned?" />
            <RichText text={lesson.apply.intro} />
            <ChallengeView challenge={lesson.apply.challenge} label="Apply — a new situation" onComplete={(r) => setApplyRes(r)} />
            <div className="flex justify-end border-t border-slate-800 pt-4">
              <Button variant="success" icon="Trophy" disabled={!applyRes} onClick={finish}>Finish lesson</Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

function StepTitle({ icon, title, sub }: { icon: string; title: string; sub: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/20 text-violet-200"><Icon name={icon} className="h-5 w-5" /></div>
      <div>
        <h2 className="text-lg font-bold text-white">{title}</h2>
        <p className="text-xs text-slate-400">{sub}</p>
      </div>
    </div>
  );
}

function NextBar({ onNext, onBack, label, disabled }: { onNext: () => void; onBack?: () => void; label: string; disabled?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-2 border-t border-slate-800 pt-4">
      {onBack ? <Button variant="ghost" icon="ArrowLeft" onClick={onBack}>Back</Button> : <span />}
      <Button iconRight="ArrowRight" onClick={onNext} disabled={disabled}>{label}</Button>
    </div>
  );
}

function FeedbackPanel({ lesson, firstGuess, results, explain }: { lesson: Lesson; firstGuess: string | null; results: ChallengeResult[]; explain: ExplainResult }) {
  const guess = lesson.explore.options.find((o) => o.id === firstGuess);
  const correct = lesson.explore.options.find((o) => o.correct);
  const weak = results.filter((r) => r.score < 0.7);
  const avg = activityScore(results, [explain]);
  const msg =
    avg >= 0.9 ? 'Excellent! Almost no mistakes — your understanding here is solid. 🔥' : avg >= 0.7 ? 'Good performance! There are just a few things you can still strengthen.' : avg >= 0.5 ? 'That is okay — you are still learning. Look at the concepts below and review them if needed.' : 'This one was tough for you, and that is normal. Re-read the Understand section for the concepts below — you can do this!';
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 p-4">
        <div className="text-sm font-semibold text-violet-200">Score so far: {pct(avg)}</div>
        <p className="mt-1 text-sm text-slate-200">{msg}</p>
      </div>
      {guess && (
        <div className="rounded-xl border border-slate-700 bg-slate-900/50 p-4 text-sm">
          <div className="mb-1 font-semibold text-white">Let's revisit your first guess</div>
          <p className="text-slate-300">You said: <i>"{guess.text}"</i></p>
          {guess.correct ? (
            <p className="mt-1 text-emerald-300">✓ Your instinct was right from the start! Now you also know <b>why</b>.</p>
          ) : (
            correct && <p className="mt-1 text-sky-200">Now that you know the concept, the best answer is: <b>"{correct.text}"</b> — {correct.reply}</p>
          )}
        </div>
      )}
      <div>
        <h3 className="mb-2 text-sm font-semibold text-white">Challenge results</h3>
        <ul className="space-y-1.5">
          {results.map((r) => (
            <li key={r.challengeId} className="flex items-center gap-2 rounded-lg bg-slate-900/50 p-2 text-sm">
              <Icon name={r.revealed ? 'Eye' : r.score >= 0.99 ? 'Star' : 'CheckCircle2'} className={`h-4 w-4 ${r.revealed ? 'text-amber-300' : 'text-emerald-300'}`} />
              <span className="flex-1 text-slate-200">{r.concept}</span>
              <span className="text-xs text-slate-400">{r.revealed ? 'answer revealed' : `${r.wrong} wrong · ${r.hints} hint${r.hints === 1 ? '' : 's'}`}</span>
              <span className="w-12 text-right font-mono text-xs text-slate-300">{pct(r.score)}</span>
            </li>
          ))}
          <li className="flex items-center gap-2 rounded-lg bg-slate-900/50 p-2 text-sm">
            <Icon name="MessageSquareText" className={`h-4 w-4 ${explain.passed ? 'text-emerald-300' : 'text-amber-300'}`} />
            <span className="flex-1 text-slate-200">Your explanation</span>
            <span className="text-xs text-slate-400">{explain.covered.length}/{explain.covered.length + explain.missing.length} key concepts</span>
            <span className="w-12 text-right font-mono text-xs text-slate-300">{pct(explain.score)}</span>
          </li>
        </ul>
      </div>
      {weak.length > 0 ? (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm">
          <div className="mb-2 font-semibold text-amber-200">Concepts to review</div>
          <ul className="space-y-2">
            {weak.map((r) => {
              const ch = lesson.challenges.find((c) => c.id === r.challengeId);
              return (
                <li key={r.challengeId} className="text-slate-200">
                  <b>{r.concept}:</b> <RichText text={ch?.explanation ?? ''} className="inline" />
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        <p className="text-sm text-emerald-300">No weak concepts here — keep it up! 💪</p>
      )}
      {explain.missing.length > 0 && <p className="text-xs text-slate-400">In your explanation, you could also mention: {explain.missing.join(', ')}.</p>}
    </div>
  );
}

/** Optional extra reading inside the Understand step (also saved to the Lesson Hub). */
function DeepDive({ lessonId }: { lessonId: string }) {
  const notes = notesFor(lessonId);
  if (!notes) return null;
  return (
    <details className="group rounded-xl border border-cyan-500/30 bg-cyan-500/5">
      <summary className="flex cursor-pointer list-none items-center gap-2 p-4 font-semibold text-cyan-200 focus-ring">
        <Icon name="GraduationCap" className="h-5 w-5" />
        <span className="flex-1">Deep dive: study notes <span className="font-normal text-slate-400">(optional — more detail, real-workplace tips)</span></span>
        <Icon name="ChevronRight" className="h-4 w-4 transition group-open:rotate-90" />
      </summary>
      <div className="space-y-4 border-t border-cyan-500/20 p-4">
        <div>
          <div className="mb-2 text-xs font-bold uppercase tracking-wider text-emerald-300">Key takeaways</div>
          <ul className="space-y-1.5">
            {notes.takeaways.map((t, i) => (
              <li key={i} className="flex gap-2 text-sm text-slate-200"><Icon name="CheckCircle2" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" /><RichText text={t} /></li>
            ))}
          </ul>
        </div>
        <Blocks blocks={notes.blocks} />
        <p className="text-xs text-slate-500">These notes are saved to your <b className="text-slate-300">Lesson Hub</b> when you finish the lesson, so you can re-read them anytime.</p>
      </div>
    </details>
  );
}

function LessonComplete({ lesson, reward, score, onReplay }: { lesson: Lesson; reward: RewardSummary; score: number; onReplay: () => void }) {
  const { state } = useGame();
  const world = WORLD_MAP[lesson.worldId];
  const ls = lessonsOf(lesson.worldId);
  const next = ls.find((l) => l.order > lesson.order);
  const mission = missionOf(lesson.worldId);
  const nextUnlocked = next ? isLessonUnlocked(state, next) : false;
  const missionReady = !next && mission ? isMissionUnlocked(state, mission) : false;
  const achs = useMemo(() => reward.achievements.map((id) => ACHIEVEMENTS.find((a) => a.id === id)).filter(Boolean), [reward.achievements]);
  const stars = score >= 0.9 ? 3 : score >= 0.7 ? 2 : 1;
  return (
    <div className="relative mx-auto max-w-2xl">
      {state.settings.showCelebrations && <Confetti count={50} />}
      <Card className="anim-pop space-y-5 p-6 text-center sm:p-8">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-cyan-500 text-white shadow-lg shadow-emerald-900/40">
          <Icon name="Trophy" className="h-8 w-8" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Lesson Complete!</h1>
          <p className="mt-1 text-slate-400">{lesson.title}</p>
        </div>
        <div className="flex justify-center gap-1" aria-label={`${stars} of 3 stars`}>
          {[1, 2, 3].map((i) => <Icon key={i} name="Star" className={`h-8 w-8 ${i <= stars ? 'fill-amber-300 text-amber-300' : 'text-slate-700'}`} />)}
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Stat label="Score" value={pct(score)} icon="Gauge" />
          <Stat label="XP" value={`+${reward.xp}`} icon="Zap" />
          <Stat label="Coins" value={`+${reward.coins}`} icon="Coins" />
        </div>
        {reward.isReplay && (
          <p className="rounded-lg bg-slate-800/70 p-3 text-xs text-slate-300">
            {reward.xp > 0 ? 'You improved your best score, so you earned extra XP for the improvement! 📈' : 'This is a replay — no extra XP because your best score did not go up. (Anti-farming rule: XP is only for new progress.) But it is still good practice!'}
          </p>
        )}
        {reward.levelUp && <p className="font-semibold text-violet-300">⭐ Level up! You are now Level {reward.levelUp}!</p>}
        {achs.length > 0 && (
          <div className="space-y-2">
            <div className="text-sm font-semibold text-amber-200">New achievement!</div>
            {achs.map((a) => a && (
              <div key={a.id} className="flex items-center gap-3 rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-left">
                <Icon name={a.icon} className="h-6 w-6 text-amber-300" />
                <div><div className="font-semibold text-white">{a.title}</div><div className="text-xs text-slate-300">{a.description}</div></div>
              </div>
            ))}
          </div>
        )}
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          {next && nextUnlocked && <Link to={`/lesson/${next.id}`} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-5 py-2.5 text-sm font-semibold text-white focus-ring">Next: {next.title} <Icon name="ArrowRight" className="h-4 w-4" /></Link>}
          {missionReady && mission && <Link to={`/mission/${mission.id}`} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 px-5 py-2.5 text-sm font-semibold text-white focus-ring"><Icon name="Swords" className="h-4 w-4" /> Unlocked: {mission.title}</Link>}
          <Link to={`/world/${world.id}`} className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-800/80 px-5 py-2.5 text-sm font-semibold text-slate-100 focus-ring">Back to {world.name}</Link>
          <Link to={`/hub/lesson/${lesson.id}`} className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-5 py-2.5 text-sm font-semibold text-cyan-100 focus-ring"><Icon name="Library" className="h-4 w-4" /> Review in Lesson Hub</Link>
          <Button variant="ghost" icon="RotateCcw" onClick={onReplay}>Replay</Button>
        </div>
      </Card>
    </div>
  );
}

export function Stat({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900/60 p-3">
      <Icon name={icon} className="mx-auto h-5 w-5 text-cyan-300" />
      <div className="mt-1 text-xl font-bold text-white">{value}</div>
      <div className="text-xs text-slate-400">{label}</div>
    </div>
  );
}
