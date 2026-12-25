// Lesson Hub — a library for re-reading finished lessons, handbook topics, and mission case files.
import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useGame, isWorldUnlocked } from '../hooks/useGame';
import { Card, EmptyState, Pill } from '../components/ui';
import { Icon } from '../components/Icon';
import { Blocks, RichText } from '../components/RichText';
import { WORLDS, WORLD_MAP, SKILL_LABELS } from '../data/worlds';
import { LESSONS, MISSIONS, getLesson, getMission, lessonsOf, missionOf } from '../data/content';
import { TOPICS, blocksText, getTopic, notesFor, topicsOf } from '../data/handbook';
import { pct } from '../utils/scoring';
import type { GameState, HandbookTopic, Lesson, Mission } from '../types';

// ---------------- access rules ----------------
/** Lessons appear in the hub once finished (or with Free Roam on). */
function canReadLesson(s: GameState, l: Lesson) {
  return !!s.lessons[l.id] || s.settings.freeRoam;
}
/** Handbook topics open with their phase. */
function canReadTopic(s: GameState, t: HandbookTopic) {
  return isWorldUnlocked(s, t.worldId);
}
/** Case files contain the mission answers, so they open only after the mission is completed. */
function canReadCase(s: GameState, m: Mission) {
  return !!s.missions[m.id];
}

const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric' });

// ---------------- search index ----------------
interface HubItem {
  kind: 'lesson' | 'topic' | 'case';
  id: string;
  worldId: string;
  title: string;
  subtitle: string;
  icon: string;
  to: string;
  text: string;
}

function buildIndex(): HubItem[] {
  const items: HubItem[] = [];
  for (const l of LESSONS) {
    const n = notesFor(l.id);
    items.push({
      kind: 'lesson',
      id: l.id,
      worldId: l.worldId,
      title: l.title,
      subtitle: l.subtitle,
      icon: 'BookOpen',
      to: `/hub/lesson/${l.id}`,
      text: [l.title, l.subtitle, blocksText(l.understand), n ? n.takeaways.join(' ') + ' ' + blocksText(n.blocks) : '', l.challenges.map((c) => c.concept + ' ' + c.explanation).join(' ')].join(' ').toLowerCase(),
    });
  }
  for (const t of TOPICS) {
    items.push({ kind: 'topic', id: t.id, worldId: t.worldId, title: t.title, subtitle: t.summary, icon: t.icon, to: `/hub/topic/${t.id}`, text: [t.title, t.summary, blocksText(t.blocks), (t.check ?? []).map((c) => c.q + ' ' + c.a).join(' ')].join(' ').toLowerCase() });
  }
  for (const m of MISSIONS) {
    items.push({ kind: 'case', id: m.id, worldId: m.worldId, title: m.title, subtitle: m.subtitle, icon: 'Swords', to: `/hub/case/${m.id}`, text: [m.title, m.subtitle, m.briefing, ...m.tickets.map((t) => `${t.subject} ${t.report} ${t.resolution}`)].join(' ').toLowerCase() });
  }
  return items;
}

const KIND_LABEL = { lesson: 'Lesson notes', topic: 'Handbook', case: 'Case file' } as const;

// ---------------- hub home ----------------
export function HubPage() {
  const { state } = useGame();
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<'all' | 'lesson' | 'topic' | 'case'>('all');
  const index = useMemo(buildIndex, []);

  const readable = (it: HubItem) => {
    if (it.kind === 'lesson') return canReadLesson(state, getLesson(it.id)!);
    if (it.kind === 'topic') return canReadTopic(state, getTopic(it.id)!);
    return canReadCase(state, getMission(it.id)!);
  };

  const lessonsSaved = LESSONS.filter((l) => canReadLesson(state, l)).length;
  const topicsOpen = TOPICS.filter((t) => canReadTopic(state, t)).length;
  const casesOpen = MISSIONS.filter((m) => canReadCase(state, m)).length;

  const terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const results = terms.length ? index.filter((it) => (filter === 'all' || it.kind === filter) && terms.every((t) => it.text.includes(t))) : [];

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-white sm:text-3xl"><Icon name="Library" className="h-7 w-7 text-cyan-300" /> Lesson Hub</h1>
        <p className="text-slate-400">
          Your study library. Every lesson you finish is saved here with its full notes, so you can come back and review anytime. The <b className="text-slate-200">Handbook</b> adds extra topics for each phase — things you need to know for OJT that go beyond the lessons.
        </p>
      </header>

      <div className="grid grid-cols-3 gap-3">
        <HubStat icon="BookOpen" label="Lessons saved" value={`${lessonsSaved}/${LESSONS.length}`} />
        <HubStat icon="Library" label="Handbook topics open" value={`${topicsOpen}/${TOPICS.length}`} />
        <HubStat icon="Swords" label="Case files" value={`${casesOpen}/${MISSIONS.length}`} />
      </div>

      <Card className="space-y-3 p-4">
        <label htmlFor="hub-search" className="flex items-center gap-2 text-sm font-semibold text-slate-200"><Icon name="Search" className="h-4 w-4" /> Search the hub</label>
        <input
          id="hub-search"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="e.g. APIPA, GROUP BY, Print Spooler, try except, phishing"
          className="w-full rounded-xl border border-slate-600 bg-slate-950 px-3 py-2 text-sm focus-ring"
        />
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter">
          {(['all', 'lesson', 'topic', 'case'] as const).map((f) => (
            <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} className={`rounded-full px-3 py-1 text-xs font-medium focus-ring ${filter === f ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>
              {f === 'all' ? 'Everything' : KIND_LABEL[f]}
            </button>
          ))}
        </div>
        {terms.length > 0 && (
          <div aria-live="polite">
            <p className="mb-2 text-xs text-slate-400">{results.length} result{results.length === 1 ? '' : 's'}</p>
            {results.length ? (
              <ul className="space-y-1.5">
                {results.map((it) => {
                  const open = readable(it);
                  return (
                    <li key={it.kind + it.id}>
                      {open ? (
                        <Link to={it.to} className="flex items-center gap-3 rounded-lg border border-slate-700 bg-slate-900/60 p-2.5 text-sm hover:border-cyan-500/50 focus-ring">
                          <Icon name={it.icon} className="h-4 w-4 shrink-0 text-cyan-300" />
                          <span className="min-w-0 flex-1"><span className="block truncate font-semibold text-white">{it.title}</span><span className="block truncate text-xs text-slate-400">{KIND_LABEL[it.kind]} · Phase {WORLD_MAP[it.worldId as keyof typeof WORLD_MAP].phase}</span></span>
                          <Icon name="ChevronRight" className="h-4 w-4 text-slate-500" />
                        </Link>
                      ) : (
                        <div className="flex items-center gap-3 rounded-lg border border-dashed border-slate-700 p-2.5 text-sm text-slate-500">
                          <Icon name="Lock" className="h-4 w-4 shrink-0" />
                          <span className="min-w-0 flex-1"><span className="block truncate">{it.title}</span><span className="block text-xs">{lockReason(it.kind)}</span></span>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-sm text-slate-400">Nothing matches. Try a shorter word.</p>
            )}
          </div>
        )}
      </Card>

      {!terms.length &&
        WORLDS.map((w) => {
          const ls = lessonsOf(w.id);
          const ts = topicsOf(w.id);
          const m = missionOf(w.id);
          const worldOpen = isWorldUnlocked(state, w.id);
          const show = (k: 'lesson' | 'topic' | 'case') => filter === 'all' || filter === k;
          return (
            <section key={w.id} aria-labelledby={`hub-${w.id}`} className="space-y-3">
              <h2 id={`hub-${w.id}`} className="flex items-center gap-2 text-lg font-bold text-white">
                <span className={`flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br ${w.gradient} text-white`}><Icon name={worldOpen ? w.icon : 'Lock'} className="h-4 w-4" /></span>
                Phase {w.phase}: {w.name}
              </h2>
              <div className="grid gap-3 md:grid-cols-2">
                {show('lesson') && ls.map((l) => <LessonCard key={l.id} lesson={l} />)}
                {show('topic') && ts.map((t) => <TopicCard key={t.id} topic={t} open={canReadTopic(state, t)} />)}
                {show('case') && m && <CaseCard mission={m} />}
              </div>
            </section>
          );
        })}
    </div>
  );
}

function lockReason(kind: HubItem['kind']) {
  if (kind === 'lesson') return 'Finish this lesson to save it to your hub.';
  if (kind === 'topic') return 'Opens when you unlock this phase.';
  return 'Opens after you complete this mission.';
}

function HubStat({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <Card className="p-3 sm:p-4">
      <Icon name={icon} className="h-5 w-5 text-cyan-300" />
      <div className="mt-1 text-lg font-bold text-white sm:text-xl">{value}</div>
      <div className="text-xs text-slate-400">{label}</div>
    </Card>
  );
}

function LessonCard({ lesson }: { lesson: Lesson }) {
  const { state } = useGame();
  const rec = state.lessons[lesson.id];
  const open = canReadLesson(state, lesson);
  const inner = (
    <>
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${open ? 'bg-violet-500/20 text-violet-200' : 'bg-slate-800 text-slate-500'}`}>
        <Icon name={open ? 'BookOpen' : 'Lock'} className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-bold uppercase tracking-wider text-violet-300">Lesson {lesson.order}</div>
        <div className={`font-semibold ${open ? 'text-white' : 'text-slate-400'}`}>{lesson.title}</div>
        <div className="mt-0.5 text-xs text-slate-500">{open ? (rec ? `Completed ${fmtDate(rec.firstCompletedAt)} · best ${pct(rec.bestScore)}` : 'Free Roam preview') : lockReason('lesson')}</div>
      </div>
    </>
  );
  return open ? (
    <Link to={`/hub/lesson/${lesson.id}`} className="flex gap-3 rounded-2xl border border-slate-700 bg-slate-900/60 p-4 transition hover:border-violet-400/60 focus-ring">{inner}</Link>
  ) : (
    <div className="flex gap-3 rounded-2xl border border-dashed border-slate-700 p-4">{inner}</div>
  );
}

function TopicCard({ topic, open }: { topic: HandbookTopic; open: boolean }) {
  const inner = (
    <>
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${open ? 'bg-cyan-500/15 text-cyan-200' : 'bg-slate-800 text-slate-500'}`}>
        <Icon name={open ? topic.icon : 'Lock'} className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">Handbook · ~{topic.minutes} min</div>
        <div className={`font-semibold ${open ? 'text-white' : 'text-slate-400'}`}>{topic.title}</div>
        <div className="mt-0.5 line-clamp-2 text-xs text-slate-500">{open ? topic.summary : lockReason('topic')}</div>
      </div>
    </>
  );
  return open ? (
    <Link to={`/hub/topic/${topic.id}`} className="flex gap-3 rounded-2xl border border-slate-700 bg-slate-900/60 p-4 transition hover:border-cyan-400/60 focus-ring">{inner}</Link>
  ) : (
    <div className="flex gap-3 rounded-2xl border border-dashed border-slate-700 p-4">{inner}</div>
  );
}

function CaseCard({ mission }: { mission: Mission }) {
  const { state } = useGame();
  const open = canReadCase(state, mission);
  const inner = (
    <>
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${open ? 'bg-rose-500/20 text-rose-200' : 'bg-slate-800 text-slate-500'}`}>
        <Icon name={open ? 'Swords' : 'Lock'} className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-[11px] font-bold uppercase tracking-wider text-rose-300">Case file · {mission.tickets.length} ticket{mission.tickets.length === 1 ? '' : 's'}</div>
        <div className={`font-semibold ${open ? 'text-white' : 'text-slate-400'}`}>{mission.title}</div>
        <div className="mt-0.5 text-xs text-slate-500">{open ? 'Every ticket with its cause, fix, and reasoning' : lockReason('case')}</div>
      </div>
    </>
  );
  return open ? (
    <Link to={`/hub/case/${mission.id}`} className="flex gap-3 rounded-2xl border border-slate-700 bg-slate-900/60 p-4 transition hover:border-rose-400/60 focus-ring">{inner}</Link>
  ) : (
    <div className="flex gap-3 rounded-2xl border border-dashed border-slate-700 p-4">{inner}</div>
  );
}

// ---------------- shared reading layout ----------------
function ReadingHeader({ kicker, title, subtitle, worldId }: { kicker: string; title: string; subtitle: string; worldId: string }) {
  const w = WORLD_MAP[worldId as keyof typeof WORLD_MAP];
  return (
    <div className="space-y-3">
      <Link to="/hub" className="inline-flex items-center gap-1 rounded text-sm text-slate-400 hover:text-white focus-ring"><Icon name="ArrowLeft" className="h-4 w-4" /> Lesson Hub</Link>
      <Card className="relative overflow-hidden p-5 sm:p-6">
        <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${w.gradient} opacity-10`} />
        <div className="relative">
          <div className="flex flex-wrap items-center gap-2"><Pill><Icon name={w.icon} className="h-3.5 w-3.5" /> Phase {w.phase}: {w.name}</Pill><Pill>{kicker}</Pill></div>
          <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">{title}</h1>
          <p className="mt-1 text-slate-400">{subtitle}</p>
        </div>
      </Card>
    </div>
  );
}

function SectionTitle({ icon, children }: { icon: string; children: string }) {
  return <h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-cyan-300"><Icon name={icon} className="h-4 w-4" /> {children}</h2>;
}

function Takeaways({ items }: { items: string[] }) {
  return (
    <Card className="border-emerald-500/30 bg-emerald-500/5 p-5">
      <SectionTitle icon="Star">Key takeaways</SectionTitle>
      <ul className="space-y-2">
        {items.map((t, i) => (
          <li key={i} className="flex gap-2 text-slate-200"><Icon name="CheckCircle2" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" /><RichText text={t} /></li>
        ))}
      </ul>
    </Card>
  );
}

function PrevNext<T extends { id: string; title: string }>({ list, current, base }: { list: T[]; current: string; base: string }) {
  const i = list.findIndex((x) => x.id === current);
  const prev = i > 0 ? list[i - 1] : null;
  const next = i >= 0 && i < list.length - 1 ? list[i + 1] : null;
  if (!prev && !next) return null;
  return (
    <nav aria-label="More reading" className="grid gap-3 sm:grid-cols-2">
      {prev ? (
        <Link to={`${base}/${prev.id}`} className="rounded-xl border border-slate-700 bg-slate-900/60 p-3 text-sm hover:border-slate-500 focus-ring"><span className="block text-xs text-slate-500">← Previous</span><span className="font-semibold text-white">{prev.title}</span></Link>
      ) : <span />}
      {next && (
        <Link to={`${base}/${next.id}`} className="rounded-xl border border-slate-700 bg-slate-900/60 p-3 text-right text-sm hover:border-slate-500 focus-ring"><span className="block text-xs text-slate-500">Next →</span><span className="font-semibold text-white">{next.title}</span></Link>
      )}
    </nav>
  );
}

// ---------------- lesson reading view ----------------
export function HubLessonPage() {
  const { id = '' } = useParams();
  const { state } = useGame();
  const lesson = getLesson(id);
  if (!lesson) return <EmptyState icon="BookOpen" title="Lesson not found" body="The link may be wrong." action={<Link to="/hub" className="text-cyan-300 underline">Back to the Lesson Hub</Link>} />;
  if (!canReadLesson(state, lesson))
    return <EmptyState icon="Lock" title="Not in your hub yet" body="Finish this lesson first — then all its notes are saved here for review." action={<Link to={`/world/${lesson.worldId}`} className="text-cyan-300 underline">Go to {WORLD_MAP[lesson.worldId].name}</Link>} />;
  const notes = notesFor(lesson.id);
  const rec = state.lessons[lesson.id];
  const readableLessons = LESSONS.filter((l) => canReadLesson(state, l));
  const correctGuess = lesson.explore.options.find((o) => o.correct);

  return (
    <article className="mx-auto max-w-4xl space-y-5">
      <ReadingHeader kicker={`Lesson ${lesson.order} · ${SKILL_LABELS[lesson.skill]}`} title={lesson.title} subtitle={lesson.subtitle} worldId={lesson.worldId} />
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
        {rec ? <span>Completed {fmtDate(rec.firstCompletedAt)} · best score {pct(rec.bestScore)} · played {rec.times}×</span> : <span>Free Roam preview — not completed yet</span>}
        <Link to={`/lesson/${lesson.id}`} className="ml-auto inline-flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-1.5 font-semibold text-slate-200 hover:bg-slate-700 focus-ring"><Icon name="RotateCcw" className="h-3.5 w-3.5" /> {rec ? 'Replay lesson' : 'Start lesson'}</Link>
      </div>

      {notes && <Takeaways items={notes.takeaways} />}

      <Card className="p-5 sm:p-6">
        <SectionTitle icon="MessageCircle">The situation</SectionTitle>
        <p className="mb-1 text-sm"><b className="text-white">{lesson.scenario.speaker}</b> <span className="text-slate-400">· {lesson.scenario.role}</span></p>
        <RichText text={lesson.scenario.text} className="text-slate-300" />
        {correctGuess && (
          <div className="mt-3 rounded-lg bg-slate-800/60 p-3 text-sm text-slate-300">
            <b className="text-slate-100">{lesson.explore.prompt}</b>
            <p className="mt-1">✓ {correctGuess.text} — <span className="text-slate-400">{correctGuess.reply}</span></p>
          </div>
        )}
      </Card>

      <Card className="p-5 sm:p-6">
        <SectionTitle icon="BookOpen">The concept</SectionTitle>
        <Blocks blocks={lesson.understand} tryIt />
      </Card>

      {notes && (
        <Card className="p-5 sm:p-6">
          <SectionTitle icon="GraduationCap">Deep dive: study notes</SectionTitle>
          <Blocks blocks={notes.blocks} tryIt />
        </Card>
      )}

      <Card className="p-5 sm:p-6">
        <SectionTitle icon="Swords">Challenges and why the answers are right</SectionTitle>
        <ol className="space-y-4">
          {[...lesson.challenges, lesson.apply.challenge].map((c, i) => (
            <li key={c.id} className="rounded-xl border border-slate-700 bg-slate-900/50 p-4">
              <div className="mb-1 flex flex-wrap items-center gap-2 text-xs"><span className="font-bold text-violet-300">{i < lesson.challenges.length ? `Challenge ${i + 1}` : 'Apply'}</span><span className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-400">{c.concept}</span></div>
              <RichText text={c.prompt} className="text-sm text-slate-200" />
              <div className="mt-2 rounded-lg border border-violet-500/30 bg-violet-500/10 p-3 text-sm text-slate-200"><b className="text-violet-200">Why: </b><RichText text={c.explanation} className="inline" /></div>
            </li>
          ))}
        </ol>
      </Card>

      <Card className="p-5 sm:p-6">
        <SectionTitle icon="MessageSquareText">Model explanation</SectionTitle>
        <RichText text={lesson.explain.prompt} className="mb-2 text-sm font-semibold text-slate-200" />
        <div className="rounded-lg bg-slate-800/60 p-3 text-sm text-slate-300"><RichText text={lesson.explain.sample} /></div>
        <p className="mt-2 text-xs text-slate-500">Key concepts: {lesson.explain.rubric.map((r) => r.concept).join(' · ')}</p>
      </Card>

      <PrevNext list={readableLessons} current={lesson.id} base="/hub/lesson" />
    </article>
  );
}

// ---------------- handbook topic view ----------------
export function HubTopicPage() {
  const { id = '' } = useParams();
  const { state } = useGame();
  const topic = getTopic(id);
  if (!topic) return <EmptyState icon="BookOpen" title="Topic not found" body="The link may be wrong." action={<Link to="/hub" className="text-cyan-300 underline">Back to the Lesson Hub</Link>} />;
  if (!canReadTopic(state, topic))
    return <EmptyState icon="Lock" title="This phase is still locked" body={`Handbook topics for ${WORLD_MAP[topic.worldId].name} open when you unlock that phase.`} action={<Link to="/hub" className="text-cyan-300 underline">Back to the Lesson Hub</Link>} />;
  const readable = TOPICS.filter((t) => canReadTopic(state, t));
  return (
    <article className="mx-auto max-w-4xl space-y-5">
      <ReadingHeader kicker={`Handbook · ~${topic.minutes} min read`} title={topic.title} subtitle={topic.summary} worldId={topic.worldId} />
      <Card className="p-5 sm:p-6">
        <Blocks blocks={topic.blocks} tryIt />
      </Card>
      {topic.check && topic.check.length > 0 && (
        <Card className="p-5 sm:p-6">
          <SectionTitle icon="Brain">Check yourself</SectionTitle>
          <p className="mb-3 text-xs text-slate-500">Answer in your head (or out loud) first, then open the answer. No score — this is just for you.</p>
          <ul className="space-y-2">
            {topic.check.map((c, i) => (
              <li key={i}>
                <details className="group rounded-xl border border-slate-700 bg-slate-900/50 p-3">
                  <summary className="cursor-pointer list-none text-sm font-semibold text-slate-100 focus-ring">
                    <span className="mr-2 text-cyan-300">Q{i + 1}.</span>{c.q}
                    <span className="ml-2 text-xs font-normal text-cyan-300 group-open:hidden">Show answer</span>
                  </summary>
                  <div className="mt-2 border-t border-slate-800 pt-2 text-sm text-emerald-200"><RichText text={c.a} /></div>
                </details>
              </li>
            ))}
          </ul>
        </Card>
      )}
      <PrevNext list={readable} current={topic.id} base="/hub/topic" />
    </article>
  );
}

// ---------------- mission case file view ----------------
export function HubCasePage() {
  const { id = '' } = useParams();
  const { state } = useGame();
  const mission = getMission(id);
  if (!mission) return <EmptyState icon="Swords" title="Case file not found" body="The link may be wrong." action={<Link to="/hub" className="text-cyan-300 underline">Back to the Lesson Hub</Link>} />;
  if (!canReadCase(state, mission))
    return <EmptyState icon="Lock" title="Case file locked" body="Complete this mission first — the case file contains the answers." action={<Link to={`/world/${mission.worldId}`} className="text-cyan-300 underline">Go to {WORLD_MAP[mission.worldId].name}</Link>} />;
  const rec = state.missions[mission.id];
  return (
    <article className="mx-auto max-w-4xl space-y-5">
      <ReadingHeader kicker={mission.isFinal ? 'Final assessment case file' : 'Mission case file'} title={mission.title} subtitle={mission.subtitle} worldId={mission.worldId} />
      <p className="text-xs text-slate-400">Completed {fmtDate(rec.firstCompletedAt)} · best score {pct(rec.bestScore)}</p>
      <Card className="p-5 sm:p-6">
        <SectionTitle icon="ScrollText">Briefing</SectionTitle>
        <RichText text={mission.briefing} className="text-slate-300" />
      </Card>
      {mission.tickets.map((t) => (
        <Card key={t.id} className="space-y-4 p-5 sm:p-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs"><span className="font-mono text-slate-400">{t.number}</span><Pill>{t.priority}</Pill><Pill>{SKILL_LABELS[t.skill]}</Pill></div>
            <h2 className="mt-1 text-lg font-bold text-white">{t.subject}</h2>
            <p className="text-sm text-slate-400">From {t.from.name} · {t.from.dept}</p>
          </div>
          <div className="rounded-lg bg-slate-800/60 p-3 text-sm text-slate-300"><b className="text-slate-100">Report: </b><RichText text={t.report} className="inline" /></div>
          <ol className="space-y-3">
            {t.stages.map((s, i) => (
              <li key={i} className="text-sm">
                <div className="font-semibold text-slate-100">{i + 1}. {s.title}</div>
                {s.type === 'investigate' && (
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-slate-300">
                    {s.evidence.filter((e) => e.relevant).map((e) => (
                      <li key={e.id}><b className="text-slate-200">{e.label}</b>{e.note ? <>: <RichText text={e.note} className="inline" /></> : null}</li>
                    ))}
                  </ul>
                )}
                {s.type === 'challenge' && (
                  <div className="mt-1 rounded-lg border border-violet-500/30 bg-violet-500/10 p-3 text-slate-200"><RichText text={s.challenge.prompt} className="mb-1 text-slate-300" /><b className="text-violet-200">Why: </b><RichText text={s.challenge.explanation} className="inline" /></div>
                )}
                {s.type === 'explain' && (
                  <div className="mt-1 rounded-lg bg-slate-800/60 p-3 text-slate-300"><b className="text-slate-100">Model explanation: </b><RichText text={s.spec.sample} className="inline" /></div>
                )}
              </li>
            ))}
          </ol>
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-100"><b>Resolution: </b><RichText text={t.resolution} className="inline" /></div>
        </Card>
      ))}
    </article>
  );
}
