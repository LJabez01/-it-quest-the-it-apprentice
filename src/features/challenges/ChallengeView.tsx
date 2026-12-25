import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { BugId, Challenge, ChallengeResult, ChoiceOption } from '../../types';
import { Blocks, RichText } from '../../components/RichText';
import { Button } from '../../components/ui';
import { Icon } from '../../components/Icon';
import { CodeEditor } from '../../components/CodeEditor';
import { challengeScore } from '../../utils/scoring';
import { hashString, normalize, shuffleDifferent } from '../../utils/text';
import { useGame } from '../../hooks/useGame';
import { gradeSql, createSampleDb, runSql } from '../sql/sqlEngine';
import { ResultTable, SchemaPanel } from '../sql/SqlPlayground';
import { runPython, type PyResult, type PyTestResult } from '../python/pythonRunner';
import { PyOutput, PyStatusBadge } from '../python/PythonPlayground';
import { TerminalSim } from '../networking/TerminalSim';
import { WidgetHost } from '../widgets/WidgetHost';
import { ShopFrame, type ShopHandle } from '../qa/ShopFrame';
import { PwResults, RunnerNotice, hostFrom } from '../qa/PwRunner';
import { preloadPwRunner, runSpec, type PwRunResult } from '../qa/pwEngine';

type Feedback = { tone: 'ok' | 'bad' | 'info'; text: string } | null;

interface Api {
  wrong: (msg: string) => void;
  info: (msg: string) => void;
  solve: (msg?: string) => void;
  done: boolean;
  revealed: boolean;
}

/** Generic wrapper: attempts, progressive hints, reveal, scoring. */
export function ChallengeView({ challenge, onComplete, label = 'Challenge' }: { challenge: Challenge; onComplete: (r: ChallengeResult) => void; label?: string }) {
  const game = useGame();
  const [wrong, setWrong] = useState(0);
  const [hints, setHints] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [solved, setSolved] = useState(false);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [shake, setShake] = useState(false);
  useEffect(() => {
    if (!shake) return;
    const t = setTimeout(() => setShake(false), 650);
    return () => clearTimeout(t);
  }, [shake]);
  const reported = useRef(false);

  const finish = (isRevealed: boolean, w = wrong) => {
    if (reported.current) return;
    reported.current = true;
    const r: ChallengeResult = {
      challengeId: challenge.id,
      concept: challenge.concept,
      skill: challenge.skill,
      solved: !isRevealed,
      wrong: w,
      hints,
      revealed: isRevealed,
      score: challengeScore(w, hints, isRevealed),
    };
    game.recordChallenge(r);
    onComplete(r);
  };

  const api: Api = {
    wrong: (msg) => {
      if (solved || revealed) return;
      setWrong((w) => w + 1);
      setFeedback({ tone: 'bad', text: msg });
      setShake(true);
    },
    info: (msg) => setFeedback({ tone: 'info', text: msg }),
    solve: (msg) => {
      if (solved || revealed) return;
      setSolved(true);
      setFeedback({ tone: 'ok', text: msg ?? 'Correct! 🎉' });
      finish(false);
    },
    done: solved || revealed,
    revealed,
  };

  const reveal = () => {
    setRevealed(true);
    setFeedback({ tone: 'info', text: 'The answer/explanation is now shown. That is okay — what matters is that you understand why. (Your score is lower for this one.)' });
    finish(true);
  };

  const done = solved || revealed;
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-300">
        <Icon name="Swords" className="h-4 w-4" /> {label}
        <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] normal-case tracking-normal text-slate-400">{challenge.concept}</span>
      </div>
      <RichText text={challenge.prompt} className="text-base text-slate-100" />
      {challenge.context && <Blocks blocks={challenge.context} />}

      <div className={shake ? 'anim-shake' : ''}>
        <Body challenge={challenge} api={api} />
      </div>

      {feedback && (
        <div
          className={`anim-up flex gap-2 rounded-xl border p-3 text-sm ${feedback.tone === 'ok' ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100' : feedback.tone === 'bad' ? 'border-rose-500/40 bg-rose-500/10 text-rose-100' : 'border-sky-500/40 bg-sky-500/10 text-sky-100'}`}
          role="status"
          aria-live="polite"
        >
          <Icon name={feedback.tone === 'ok' ? 'CheckCircle2' : feedback.tone === 'bad' ? 'XCircle' : 'Info'} className="mt-0.5 h-5 w-5 shrink-0" />
          <RichText text={feedback.text} />
        </div>
      )}

      {done && (
        <div className="anim-up rounded-xl border border-violet-500/30 bg-violet-500/10 p-4 text-sm text-slate-200">
          <div className="mb-1 flex items-center gap-2 font-semibold text-violet-200"><Icon name="Lightbulb" className="h-4 w-4" /> Why this is the answer</div>
          <RichText text={challenge.explanation} />
        </div>
      )}

      {!done && (
        <div className="flex flex-wrap items-start gap-2">
          {hints < challenge.hints.length && (
            <Button size="sm" variant="secondary" icon="Lightbulb" onClick={() => setHints((h) => h + 1)}>
              Hint {hints + 1}/{challenge.hints.length}
            </Button>
          )}
          {wrong >= 3 && (
            <Button size="sm" variant="ghost" icon="Eye" onClick={reveal}>Show the explanation and continue</Button>
          )}
          <span className="self-center text-xs text-slate-500">{wrong > 0 ? `Wrong attempts: ${wrong}` : 'Attempts are unlimited — but your score is higher with fewer mistakes and hints.'}</span>
        </div>
      )}
      {hints > 0 && (
        <ul className="space-y-1.5">
          {challenge.hints.slice(0, hints).map((h, i) => (
            <li key={i} className="flex gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-2 text-sm text-amber-100">
              <Icon name="Lightbulb" className="mt-0.5 h-4 w-4 shrink-0" />
              <RichText text={`**Hint ${i + 1}:** ${h}`} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Body({ challenge, api }: { challenge: Challenge; api: Api }) {
  switch (challenge.kind) {
    case 'choice':
      return <ChoiceBody options={challenge.options} multi={!!challenge.multi} api={api} />;
    case 'order':
      return <OrderBody id={challenge.id} items={challenge.items} api={api} />;
    case 'classify':
      return <ClassifyBody id={challenge.id} categories={challenge.categories} items={challenge.items} api={api} />;
    case 'input':
      return <InputBody accept={challenge.accept} placeholder={challenge.placeholder} caseSensitive={challenge.caseSensitive} api={api} />;
    case 'sql':
      return <SqlBody challenge={challenge} api={api} />;
    case 'python':
      return <PythonBody challenge={challenge} api={api} />;
    case 'terminal':
      return <TerminalBody challenge={challenge} api={api} />;
    case 'sim':
      return <SimBody challenge={challenge} api={api} />;
    case 'playwright':
      return <PlaywrightBody challenge={challenge} api={api} />;
  }
}

// ---------------- choice ----------------
export function ChoiceBody({ options, multi, api, submitLabel = 'Check answer' }: { options: ChoiceOption[]; multi: boolean; api: Api; submitLabel?: string }) {
  const [sel, setSel] = useState<string[]>([]);
  const [tried, setTried] = useState<string[]>([]);
  const toggle = (id: string) => {
    if (api.done) return;
    setSel((s) => (multi ? (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]) : [id]));
  };
  const check = () => {
    if (!sel.length) return api.info('Pick an answer first.');
    if (!multi) {
      const o = options.find((x) => x.id === sel[0])!;
      if (o.correct) api.solve('Correct! 🎉');
      else {
        setTried((t) => [...t, o.id]);
        api.wrong(o.feedback ?? 'That is not the best answer. Try again.');
      }
      return;
    }
    const correct = options.filter((o) => o.correct).map((o) => o.id);
    const wrongPicked = sel.filter((id) => !correct.includes(id));
    const missing = correct.filter((id) => !sel.includes(id));
    if (!wrongPicked.length && !missing.length) return api.solve('Correct! You got all the right answers. 🎉');
    const fb = wrongPicked.map((id) => options.find((o) => o.id === id)?.feedback).filter(Boolean);
    api.wrong([wrongPicked.length ? `${wrongPicked.length} of your picks ${wrongPicked.length === 1 ? 'is' : 'are'} wrong.` : '', missing.length ? `You missed ${missing.length} more correct ${missing.length === 1 ? 'answer' : 'answers'}.` : '', ...fb].filter(Boolean).join(' '));
  };
  return (
    <div className="space-y-2">
      {multi && <p className="text-xs text-slate-400">Select ALL that apply.</p>}
      <div className="space-y-2" role={multi ? 'group' : 'radiogroup'}>
        {options.map((o, i) => {
          const on = sel.includes(o.id);
          const showCorrect = api.revealed && o.correct;
          return (
            <button
              key={o.id}
              type="button"
              role={multi ? 'checkbox' : 'radio'}
              aria-checked={on}
              onClick={() => toggle(o.id)}
              className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left text-sm transition focus-ring ${
                showCorrect ? 'border-emerald-400 bg-emerald-500/15' : on ? 'border-violet-400 bg-violet-500/15 text-white' : tried.includes(o.id) ? 'border-rose-500/30 bg-slate-900/40 text-slate-400' : 'border-slate-700 bg-slate-900/60 hover:border-slate-500'
              }`}
            >
              <span className={`flex h-6 w-6 shrink-0 items-center justify-center ${multi ? 'rounded-md' : 'rounded-full'} border text-xs font-bold ${on ? 'border-violet-300 bg-violet-500 text-white' : 'border-slate-600 text-slate-400'}`}>
                {multi ? (on ? '✓' : '') : String.fromCharCode(65 + i)}
              </span>
              <RichText text={o.text} />
            </button>
          );
        })}
      </div>
      {!api.done && <Button onClick={check} icon="Check">{submitLabel}</Button>}
    </div>
  );
}

// ---------------- order ----------------
function OrderBody({ id, items, api }: { id: string; items: { id: string; text: string }[]; api: Api }) {
  const [userOrder, setOrder] = useState(() => shuffleDifferent(items, hashString(id)));
  const [userMarks, setMarks] = useState<boolean[] | null>(null);
  // Once the answer is revealed, show the correct order.
  const order = api.revealed ? items : userOrder;
  const marks = api.revealed ? items.map(() => true) : userMarks;
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= order.length || api.done) return;
    const next = [...userOrder];
    [next[i], next[j]] = [next[j], next[i]];
    setOrder(next);
    setMarks(null);
  };
  const check = () => {
    const m = order.map((it, i) => it.id === items[i].id);
    setMarks(m);
    const n = m.filter(Boolean).length;
    if (n === items.length) api.solve('The order is correct! 🎉');
    else api.wrong(`${n} of ${items.length} are in the right position. The ones marked red are not in the right spot yet.`);
  };
  return (
    <div className="space-y-2">
      <p className="text-xs text-slate-400">Use the ↑ ↓ buttons to arrange the order.</p>
      <ol className="space-y-2">
        {order.map((it, i) => (
          <li key={it.id} className={`flex items-center gap-2 rounded-xl border p-2 text-sm ${marks ? (marks[i] ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-rose-500/50 bg-rose-500/10') : 'border-slate-700 bg-slate-900/60'}`}>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-800 text-xs font-bold text-slate-300">{i + 1}</span>
            <span className="flex-1"><RichText text={it.text} /></span>
            <span className="flex flex-col gap-0.5">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0 || api.done} className="rounded p-1 text-slate-400 hover:bg-slate-700 hover:text-white disabled:opacity-30 focus-ring" aria-label={`Move up: ${it.text}`}><Icon name="ArrowUp" className="h-4 w-4" /></button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === order.length - 1 || api.done} className="rounded p-1 text-slate-400 hover:bg-slate-700 hover:text-white disabled:opacity-30 focus-ring" aria-label={`Move down: ${it.text}`}><Icon name="ArrowDown" className="h-4 w-4" /></button>
            </span>
          </li>
        ))}
      </ol>
      {!api.done && <Button onClick={check} icon="Check">Check order</Button>}
    </div>
  );
}

// ---------------- classify ----------------
function ClassifyBody({ id, categories, items, api }: { id: string; categories: string[]; items: { id: string; text: string; category: string }[]; api: Api }) {
  const shuffled = useMemo(() => shuffleDifferent(items, hashString(id) + 7), [items, id]);
  const [ans, setAns] = useState<Record<string, string>>({});
  const [marks, setMarks] = useState<Record<string, boolean> | null>(null);
  const check = () => {
    if (Object.keys(ans).length < items.length) return api.info('Give an answer for every item first.');
    const m = Object.fromEntries(items.map((it) => [it.id, ans[it.id] === it.category]));
    setMarks(m);
    const n = Object.values(m).filter(Boolean).length;
    if (n === items.length) api.solve('Perfect classification! 🎉');
    else api.wrong(`${n} of ${items.length} are correct. Fix the ones marked red.`);
  };
  return (
    <div className="space-y-2">
      <ul className="space-y-2">
        {shuffled.map((it) => {
          const val = api.revealed ? it.category : ans[it.id] ?? '';
          return (
            <li key={it.id} className={`flex flex-col gap-2 rounded-xl border p-3 text-sm sm:flex-row sm:items-center ${marks ? (marks[it.id] ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-rose-500/50 bg-rose-500/10') : 'border-slate-700 bg-slate-900/60'}`}>
              <span className="flex-1"><RichText text={it.text} /></span>
              <select
                value={val}
                disabled={api.done}
                onChange={(e) => {
                  setAns((a) => ({ ...a, [it.id]: e.target.value }));
                  setMarks(null);
                }}
                className="rounded-lg border border-slate-600 bg-slate-950 px-2 py-1.5 text-sm focus-ring sm:w-56"
                aria-label={`Category for: ${it.text}`}
              >
                <option value="" disabled>— Choose —</option>
                {categories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </li>
          );
        })}
      </ul>
      {!api.done && <Button onClick={check} icon="Check">Check</Button>}
    </div>
  );
}

// ---------------- input ----------------
function InputBody({ accept, placeholder, caseSensitive, api }: { accept: string[]; placeholder?: string; caseSensitive?: boolean; api: Api }) {
  const [v, setV] = useState('');
  const norm = (s: string) => {
    const t = s.trim().replace(/[.\s]+$/, '').replace(/\s+/g, ' ');
    return caseSensitive ? t : normalize(t);
  };
  const check = () => {
    if (!v.trim()) return api.info('Type an answer first.');
    if (accept.some((a) => norm(a) === norm(v))) api.solve(`Correct! The answer is **${accept[0]}**. 🎉`);
    else api.wrong(`"${v.trim()}" is not correct yet. Read the question again and try again.`);
  };
  return (
    <div className="flex flex-wrap gap-2">
      <input
        value={api.revealed ? accept[0] : v}
        onChange={(e) => setV(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && !api.done && check()}
        disabled={api.done}
        placeholder={placeholder}
        className="min-w-0 flex-1 rounded-xl border border-slate-600 bg-slate-950 px-3 py-2 font-mono text-sm focus-ring"
        aria-label="Your answer"
      />
      {!api.done && <Button onClick={check} icon="Check">Check</Button>}
    </div>
  );
}

// ---------------- SQL ----------------
function SqlBody({ challenge, api }: { challenge: Extract<Challenge, { kind: 'sql' }>; api: Api }) {
  const game = useGame();
  const [sql, setSql] = useState(challenge.starter ?? '');
  const [preview, setPreview] = useState<{ columns: string[]; values: unknown[][] } | null>(null);
  const [previewMsg, setPreviewMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [schema, setSchema] = useState(false);

  useEffect(() => {
    if (api.revealed) setSql(challenge.expected);
  }, [api.revealed, challenge.expected]);

  const runPreview = async () => {
    setBusy(true);
    try {
      const db = await createSampleDb();
      const r = runSql(db, sql);
      db.close();
      if (!r.ok) {
        setPreview(null);
        setPreviewMsg({ ok: false, text: r.friendly ?? 'Error' });
      } else {
        const last = r.results[r.results.length - 1];
        setPreview(last ? { columns: last.columns, values: last.values } : null);
        setPreviewMsg({ ok: true, text: last ? `${last.values.length} row(s) — this is only a preview (fresh database copy). Submit when you are sure.` : `${r.changes} row(s) affected (preview on a fresh copy).` });
        game.recordSql(sql);
      }
    } finally {
      setBusy(false);
    }
  };
  const submit = async () => {
    setBusy(true);
    try {
      const g = await gradeSql(challenge, sql);
      if (g.userResult) setPreview(g.userResult);
      if (g.passed) api.solve(g.message);
      else if (g.error) api.info(`${g.message} (This did not count as a wrong attempt — just fix the error.)`);
      else api.wrong(g.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="space-y-3">
      <CodeEditor value={sql} onChange={setSql} onRun={runPreview} language="sql" minRows={4} label="SQL editor for the challenge" />
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" icon="Play" onClick={runPreview} disabled={busy}>Run (preview)</Button>
        {!api.done && <Button icon="Send" onClick={submit} disabled={busy}>Submit query</Button>}
        <Button variant="ghost" icon="Table" onClick={() => setSchema((s) => !s)} aria-expanded={schema}>Schema</Button>
      </div>
      {schema && <SchemaPanel />}
      {previewMsg && <p className={`text-xs ${previewMsg.ok ? 'text-slate-400' : 'text-rose-300'}`}>{previewMsg.text}</p>}
      {preview && <ResultTable result={preview} />}
    </div>
  );
}

// ---------------- Python ----------------
function stripComments(code: string) {
  return code
    .split('\n')
    .map((l) => l.replace(/#.*$/, ''))
    .join('\n');
}

function PythonBody({ challenge, api }: { challenge: Extract<Challenge, { kind: 'python' }>; api: Api }) {
  const game = useGame();
  const [code, setCode] = useState(challenge.starter);
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState<PyResult | null>(null);
  const [tests, setTests] = useState<PyTestResult[] | null>(null);

  const run = async () => {
    setBusy(true);
    const r = await runPython(code, challenge.stdin ?? '');
    setBusy(false);
    setOut(r);
    game.recordPython(code, r.ok);
  };
  const submit = async () => {
    const plain = stripComments(code);
    const missing = (challenge.mustInclude ?? []).filter((k) => !plain.includes(k));
    if (missing.length) return api.info(`For this challenge you need to use: ${missing.map((m) => `\`${m.trim()}\``).join(', ')}.`);
    setBusy(true);
    const r = await runPython(code, challenge.stdin ?? '', challenge.tests);
    setBusy(false);
    setOut(r);
    game.recordPython(code, r.ok);
    if (!r.ok) {
      setTests(null);
      if (r.timeout) return api.wrong('Your code timed out (possibly an infinite loop). Check your loop conditions.');
      return api.info('Your code has an error, so the tests could not run. Read the error explanation below, fix it, and submit again. (This did not count as a wrong attempt.)');
    }
    setTests(r.tests);
    const passed = r.tests.filter((t) => t.passed).length;
    if (passed === r.tests.length) api.solve(`All ${passed} tests passed! 🎉 Your code works with different inputs — not just the example.`);
    else api.wrong(`${passed}/${r.tests.length} tests passed. Check the failed tests below.`);
  };
  return (
    <div className="space-y-3">
      <div className="flex justify-end"><PyStatusBadge /></div>
      <CodeEditor value={code} onChange={setCode} onRun={run} language="python" minRows={10} label="Python editor for the challenge" />
      {challenge.stdin !== undefined && (
        <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-2 text-xs text-slate-400">
          <b className="text-slate-300">Program input (stdin) that will be used:</b>
          <pre className="mt-1 font-mono text-slate-200">{challenge.stdin}</pre>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" icon={busy ? 'Loader2' : 'Play'} onClick={run} disabled={busy}>Run</Button>
        {!api.done && <Button icon="Send" onClick={submit} disabled={busy}>Submit (run tests)</Button>}
        <Button variant="ghost" icon="RotateCcw" onClick={() => { setCode(challenge.starter); setOut(null); setTests(null); }} disabled={busy}>Reset code</Button>
      </div>
      <PyOutput result={out} />
      {tests && (
        <ul className="space-y-1" aria-label="Test results">
          {tests.map((t, i) => (
            <li key={i} className={`flex gap-2 rounded-lg p-2 text-xs ${t.passed ? 'bg-emerald-500/10 text-emerald-200' : 'bg-rose-500/10 text-rose-200'}`}>
              <Icon name={t.passed ? 'CheckCircle2' : 'XCircle'} className="h-4 w-4 shrink-0" />
              <span>
                <b>{t.desc}</b>
                {!t.passed && t.message && <span className="block font-mono text-[11px] opacity-90">{friendlyTestMessage(t.message)}</span>}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function friendlyTestMessage(m: string) {
  const name = m.match(/NameError: name '(\w+)' is not defined/);
  if (name) return `"${name[1]}" was not found — make sure you defined it (with the right spelling).`;
  return m.replace(/^AssertionError:?\s*/, '') || 'The result does not match.';
}

// ---------------- terminal ----------------
function TerminalBody({ challenge, api }: { challenge: Extract<Challenge, { kind: 'terminal' }>; api: Api }) {
  const [done, setDone] = useState<boolean[]>(() => challenge.requiredCommands.map(() => false));
  const onCommand = (cmd: string) => {
    setDone((d) => d.map((v, i) => v || new RegExp(challenge.requiredCommands[i].pattern, 'i').test(cmd)));
  };
  const all = done.every(Boolean) || api.revealed;
  return (
    <div className="space-y-3">
      <TerminalSim net={challenge.net} onCommand={onCommand} />
      <ul className="space-y-1 text-sm" aria-label="Investigation checklist">
        {challenge.requiredCommands.map((c, i) => (
          <li key={i} className={`flex items-center gap-2 ${done[i] ? 'text-emerald-300' : 'text-slate-400'}`}>
            <Icon name={done[i] ? 'CheckCircle2' : 'Target'} className="h-4 w-4" /> {c.label}
          </li>
        ))}
      </ul>
      {all ? (
        <div className="anim-up space-y-2 rounded-xl border border-slate-700 bg-slate-900/50 p-3">
          <RichText text={challenge.question.prompt} className="font-semibold text-white" />
          <ChoiceBody options={challenge.question.options} multi={false} api={api} submitLabel="Submit diagnosis" />
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-slate-700 p-3 text-sm text-slate-400"><Icon name="Lock" className="mr-1 inline h-4 w-4" /> The diagnosis unlocks once you finish the investigation checklist using the terminal.</p>
      )}
    </div>
  );
}

// ---------------- sim ----------------
function SimBody({ challenge, api }: { challenge: Extract<Challenge, { kind: 'sim' }>; api: Api }) {
  const onEvent = (e: string) => {
    if (api.done) return;
    if (e === challenge.goalEvent) return api.solve('You did it! 🎉');
    const w = challenge.wrongEvents ?? [];
    const exact = w.find((x) => x.event === e);
    if (exact) return api.wrong(exact.feedback);
    if (e.startsWith('end-task:')) {
      const other = w.find((x) => x.event === 'end-task:other');
      if (other) return api.wrong(other.feedback);
    }
    if (e.startsWith('wrong:') || e.startsWith('goal-fail:')) return api.wrong('That is not the right action for this problem. Read the status/evidence again.');
  };
  return (
    <div className="space-y-2">
      {challenge.instructions && <p className="text-sm text-slate-400"><Icon name="Info" className="mr-1 inline h-4 w-4" />{challenge.instructions}</p>}
      <WidgetHost spec={challenge.widget} onEvent={onEvent} />
    </div>
  );
}

// ---------------- playwright ----------------
function stripJsComments(code: string) {
  return code.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
}

type PwCheck = { label: string; ok: boolean; detail?: string };

function PlaywrightBody({ challenge, api }: { challenge: Extract<Challenge, { kind: 'playwright' }>; api: Api }) {
  const game = useGame();
  const [code, setCode] = useState(challenge.starter);
  const [busy, setBusy] = useState(false);
  const [phase, setPhase] = useState('');
  const [result, setResult] = useState<PwRunResult | null>(null);
  const [checks, setChecks] = useState<PwCheck[] | null>(null);
  const [frameBugs, setFrameBugs] = useState<BugId[]>([]);
  const handle = useRef<ShopHandle>({ app: null, doc: null, win: null });
  useEffect(() => preloadPwRunner(), []);

  const exec = async (bugs: BugId[], label: string) => {
    const host = hostFrom(handle.current);
    if (!host) return null;
    setFrameBugs(bugs);
    setPhase(label);
    return runSpec(code, host, { bugs, onTestStart: (t) => setPhase(`${label}: ${t}`) });
  };
  const green = (r: PwRunResult) => !r.loadError && r.tests.some((t) => t.status === 'passed') && r.tests.every((t) => t.status !== 'failed');

  const run = async () => {
    setBusy(true);
    setChecks(null);
    const r = await exec([], 'Running on the fixed build');
    setBusy(false);
    if (!r) return api.info('The ShopLite preview is still loading — try again in a second.');
    setResult(r);
    game.recordPlaywright(code, green(r));
  };

  const submit = async () => {
    const plain = stripJsComments(code);
    const missing = (challenge.mustUse ?? []).filter((m) => !new RegExp(m.pattern).test(plain));
    if (missing.length) return api.info(`For this challenge your test needs to use: ${missing.map((m) => m.label).join('; ')}.`);
    const banned = (challenge.mustNotUse ?? []).filter((m) => new RegExp(m.pattern).test(plain));
    if (banned.length) return api.info(`Avoid this here: ${banned.map((m) => m.label).join('; ')}.`);
    setBusy(true);
    const list: PwCheck[] = [];
    const r = await exec([], 'Fixed build');
    if (!r) {
      setBusy(false);
      return api.info('The ShopLite preview is still loading — try again in a second.');
    }
    setResult(r);
    game.recordPlaywright(code, green(r));
    if (r.loadError) {
      setBusy(false);
      setChecks(null);
      return api.info('Your test file has an error, so the tests could not run. Read the message below, fix it, and submit again. (This did not count as a wrong attempt.)');
    }
    const ran = r.tests.filter((t) => t.status !== 'skipped');
    const minTests = challenge.minTests ?? 1;
    list.push({ label: `At least ${minTests} test${minTests > 1 ? 's' : ''} (found ${ran.length})`, ok: ran.length >= minTests });
    const passOnFixed = ran.length > 0 && ran.every((t) => t.status === 'passed');
    list.push({ label: 'All tests pass on the fixed build (v1.4)', ok: passOnFixed, detail: passOnFixed ? undefined : 'A correct test must pass when the app works. Check the failed test in the report below.' });
    const noAssert = ran.filter((t) => t.expects === 0);
    list.push({ label: 'Every test has at least one assertion (expect)', ok: noAssert.length === 0, detail: noAssert.length ? `No expect() in: ${noAssert.map((t) => t.title).join(', ')}` : undefined });
    let caughtAll = true;
    if (passOnFixed && noAssert.length === 0 && ran.length >= minTests) {
      for (const c of challenge.catchBugs ?? []) {
        const b = await exec(c.bugs, `Build with bug: ${c.label}`);
        const caught = !!b && !b.loadError && b.tests.some((t) => t.status === 'failed');
        if (!caught) caughtAll = false;
        list.push({ label: `Catches the bug: ${c.label}`, ok: caught, detail: caught ? 'Your suite FAILS on the buggy build — that is exactly what a regression test is for.' : `Your tests still PASS when this bug is present, so they would not catch it. ${c.hint}` });
      }
      setFrameBugs([]);
    } else if (challenge.catchBugs?.length) {
      caughtAll = false;
      challenge.catchBugs.forEach((c) => list.push({ label: `Catches the bug: ${c.label}`, ok: false, detail: 'Not checked yet — first make the tests pass on the fixed build, with assertions.' }));
    }
    setBusy(false);
    setPhase('');
    setChecks(list);
    if (list.every((c) => c.ok) && caughtAll)
      api.solve(
        challenge.catchBugs?.length
          ? 'Your test suite passes on the working app and fails on the broken one — it really tests something. 🎉'
          : 'All checks passed — your test runs green on the working app with real assertions. 🎉',
      );
    else api.wrong(`${list.filter((c) => c.ok).length}/${list.length} checks passed. See the checklist below.`);
  };

  return (
    <div className="space-y-3">
      <RunnerNotice />
      <CodeEditor value={code} onChange={setCode} onRun={run} language="typescript" minRows={12} label="Playwright test editor for the challenge" />
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" icon={busy ? 'Loader2' : 'Play'} onClick={run} disabled={busy}>Run tests</Button>
        {!api.done && <Button icon="Send" onClick={submit} disabled={busy}>Submit (grade my tests)</Button>}
        <Button variant="ghost" icon="RotateCcw" onClick={() => { setCode(challenge.starter); setResult(null); setChecks(null); }} disabled={busy}>Reset code</Button>
      </div>
      {checks && (
        <ul className="space-y-1" aria-label="Grading checklist">
          {checks.map((c, i) => (
            <li key={i} className={`flex gap-2 rounded-lg p-2 text-xs ${c.ok ? 'bg-emerald-500/10 text-emerald-200' : 'bg-rose-500/10 text-rose-200'}`}>
              <Icon name={c.ok ? 'CheckCircle2' : 'XCircle'} className="h-4 w-4 shrink-0" />
              <span><b>{c.label}</b>{c.detail && <span className="block opacity-90">{c.detail}</span>}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="grid gap-3 xl:grid-cols-2">
        <div>
          <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">Browser preview{frameBugs.length ? ' — buggy build' : ''}</div>
          <ShopFrame bugs={frameBugs} handle={handle} height={380} locked={busy} startPath="" />
        </div>
        <div>
          <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">Test report (fixed build)</div>
          <PwResults result={result} running={busy} current={phase} />
        </div>
      </div>
    </div>
  );
}

export function Section({ title, icon, children }: { title: string; icon: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-cyan-300"><Icon name={icon} className="h-4 w-4" /> {title}</h3>
      {children}
    </section>
  );
}
