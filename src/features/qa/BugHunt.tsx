import { useRef, useState } from 'react';
import type { BugId } from '../../types';
import { Button, SimBadge } from '../../components/ui';
import { Icon } from '../../components/Icon';
import { useGameOptional } from '../../hooks/useGame';
import { ShopFrame } from './ShopFrame';
import { AREA_LABELS, BUGS, RC_BUGS, type QaArea, type Severity } from './shopApp';

const SEV: Severity[] = ['Critical', 'High', 'Medium', 'Low'];
const SEV_RANK: Record<Severity, number> = { Critical: 3, High: 2, Medium: 1, Low: 0 };

interface Report {
  id: BugId;
  title: string;
  severity: Severity;
  sevNote: string;
}

const EMPTY = { title: '', area: 'login' as QaArea, steps: '', expected: '', actual: '', severity: 'Medium' as Severity };

/** Manual exploratory testing: reproduce defects in the buggy build, then write bug reports that get verified. */
export function BugHunt({ bugs = RC_BUGS, onEvent }: { bugs?: BugId[]; onEvent?: (e: string) => void }) {
  const game = useGameOptional();
  const [observed, setObserved] = useState<Set<BugId>>(new Set());
  const observedRef = useRef(observed);
  const [reports, setReports] = useState<Report[]>([]);
  const [f, setF] = useState(EMPTY);
  const [msg, setMsg] = useState<{ tone: 'ok' | 'bad'; text: string } | null>(null);
  const [showTips, setShowTips] = useState(false);

  const onAppEvent = (e: string) => {
    if (e.startsWith('bug:')) {
      const id = e.slice(4) as BugId;
      if (!observedRef.current.has(id)) {
        const next = new Set(observedRef.current).add(id);
        observedRef.current = next;
        setObserved(next);
      }
    }
    onEvent?.(e);
  };

  const submit = () => {
    const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
    const stepLines = f.steps.split('\n').map((l) => l.trim()).filter(Boolean);
    if (words(f.title) < 3) return setMsg({ tone: 'bad', text: 'Give the bug a clear, specific title of at least 3 words — e.g. "Cart subtotal ignores quantity". A developer should know what is wrong from the title alone.' });
    if (stepLines.length < 2) return setMsg({ tone: 'bad', text: 'Write the steps to reproduce on separate lines (at least 2) — e.g. "1. Log in as qa@shoplite.test" / "2. Add Wireless Mouse to the cart" ... Someone else must be able to repeat them exactly.' });
    if (words(f.expected) < 3 || words(f.actual) < 3) return setMsg({ tone: 'bad', text: 'Fill in both Expected result and Actual result (at least 3 words each). The gap between them IS the bug.' });
    if (f.expected.trim().toLowerCase() === f.actual.trim().toLowerCase()) return setMsg({ tone: 'bad', text: 'Expected and Actual are the same — then it is not a bug. Describe what SHOULD happen vs what DID happen.' });

    const inArea = bugs.filter((b) => BUGS[b].area === f.area);
    const open = inArea.filter((b) => !reports.some((r) => r.id === b));
    const reproduced = open.filter((b) => observed.has(b));
    if (!inArea.length) return setMsg({ tone: 'bad', text: `This build has no known defect in ${AREA_LABELS[f.area]}. Retest it — if you still see something odd, compare it with the requirements before reporting.` });
    if (!open.length) return setMsg({ tone: 'bad', text: `You have already reported every planted defect in ${AREA_LABELS[f.area]}. Explore another area.` });
    if (!reproduced.length) return setMsg({ tone: 'bad', text: `We could not confirm this: you have not REPRODUCED a defect in ${AREA_LABELS[f.area]} in this session yet. Make it happen in the app first, then report it — developers can only fix what they can reproduce.` });
    const text = `${f.title} ${f.expected} ${f.actual}`.toLowerCase();
    const scored = reproduced.map((b) => ({ b, hits: BUGS[b].keywords.filter((k) => text.includes(k.toLowerCase())).length })).sort((a, b) => b.hits - a.hits);
    if (!scored[0].hits) return setMsg({ tone: 'bad', text: 'You did reproduce a defect in this area, but the report does not describe it clearly. Say exactly what was wrong in the title and Actual result (which value, message, or behavior).' });
    const id = scored[0].b;
    const info = BUGS[id];
    const diff = SEV_RANK[f.severity] - SEV_RANK[info.severity];
    const sevNote = diff === 0 ? `Severity ${f.severity} — matches our triage. ${info.why}` : `You chose ${f.severity}; we would rate it **${info.severity}**. ${info.why}`;
    const next = [...reports, { id, title: f.title.trim(), severity: f.severity, sevNote }];
    setReports(next);
    setF({ ...EMPTY, area: f.area });
    setMsg({ tone: 'ok', text: `Bug verified: "${info.title}". The developer reproduced it from your steps. 🐞` });
    game?.recordBugReport();
    onEvent?.(`bug-reported:${id}`);
    for (let n = 1; n <= next.length; n++) onEvent?.(`bugs-found:${n}`);
  };

  const inputCls = 'w-full rounded-lg border border-slate-600 bg-slate-950 px-2.5 py-1.5 text-sm text-slate-100 focus-ring';
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
        <SimBadge label="DEMO APP" />
        <span>ShopLite v1.5-rc — a fake store running in your browser. This build has <b className="text-slate-200">{bugs.length} planted defects</b>. Test it like a real user (and like someone trying to break it).</span>
      </div>
      <div className="grid gap-3 xl:grid-cols-[1.1fr_1fr]">
        <ShopFrame bugs={bugs} onEvent={onAppEvent} height={460} />
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-xl border border-slate-700 bg-slate-900/60 p-3">
            <div className="text-sm text-slate-300">
              <Icon name="Bug" className="mr-1 inline h-4 w-4 text-rose-300" /> Verified bugs: <b className="text-white">{reports.length}</b> / {bugs.length}
            </div>
            <button type="button" className="text-xs text-cyan-300 underline focus-ring" onClick={() => setShowTips((s) => !s)} aria-expanded={showTips}>
              {showTips ? 'Hide' : 'Show'} testing ideas
            </button>
          </div>
          {showTips && (
            <ul className="anim-up list-disc space-y-1 rounded-xl border border-sky-500/30 bg-sky-500/10 p-3 pl-6 text-xs text-sky-100">
              <li>Wrong inputs: a wrong password, an invalid email, letters in a number field.</li>
              <li>Boundaries: quantity 0, 1, 10, 11, -1.</li>
              <li>Repeat actions: click Apply / Add / Remove more than once.</li>
              <li>Variations: lowercase vs uppercase search, the out-of-stock item.</li>
              <li>Skip things: leave a checkbox unchecked, leave fields empty.</li>
              <li>Check the math: does the total match price × quantity?</li>
            </ul>
          )}
          <form
            className="space-y-2 rounded-xl border border-slate-700 bg-slate-900/60 p-3"
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
            aria-label="Bug report"
          >
            <div className="text-sm font-semibold text-white">New bug report</div>
            <label className="block text-xs text-slate-400">Title<input className={inputCls} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="Short and specific, e.g. Cart subtotal ignores quantity" /></label>
            <div className="grid gap-2 sm:grid-cols-2">
              <label className="block text-xs text-slate-400">Area
                <select className={inputCls} value={f.area} onChange={(e) => setF({ ...f, area: e.target.value as QaArea })}>
                  {(Object.keys(AREA_LABELS) as QaArea[]).map((a) => <option key={a} value={a}>{AREA_LABELS[a]}</option>)}
                </select>
              </label>
              <label className="block text-xs text-slate-400">Severity
                <select className={inputCls} value={f.severity} onChange={(e) => setF({ ...f, severity: e.target.value as Severity })}>
                  {SEV.map((s) => <option key={s}>{s}</option>)}
                </select>
              </label>
            </div>
            <label className="block text-xs text-slate-400">Steps to reproduce (one per line)<textarea className={inputCls} rows={3} value={f.steps} onChange={(e) => setF({ ...f, steps: e.target.value })} placeholder={'1. Log in as qa@shoplite.test / Test@123\n2. ...'} /></label>
            <label className="block text-xs text-slate-400">Expected result<textarea className={inputCls} rows={2} value={f.expected} onChange={(e) => setF({ ...f, expected: e.target.value })} placeholder="What SHOULD happen" /></label>
            <label className="block text-xs text-slate-400">Actual result<textarea className={inputCls} rows={2} value={f.actual} onChange={(e) => setF({ ...f, actual: e.target.value })} placeholder="What ACTUALLY happened (exact message/value)" /></label>
            <Button type="submit" icon="Send" size="sm">Submit bug report</Button>
          </form>
          {msg && (
            <div className={`anim-up rounded-xl border p-3 text-sm ${msg.tone === 'ok' ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100' : 'border-rose-500/40 bg-rose-500/10 text-rose-100'}`} role="status" aria-live="polite">
              {msg.text}
            </div>
          )}
          {reports.length > 0 && (
            <ul className="space-y-2" aria-label="Verified bug reports">
              {reports.map((r, i) => (
                <li key={r.id} className="rounded-xl border border-slate-700 bg-slate-900/60 p-3 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-slate-500">BUG-{String(101 + i)}</span>
                    <span className="font-semibold text-white">{r.title}</span>
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[11px] text-slate-300">{r.severity}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{r.sevNote.replace(/\*\*/g, '')}</p>
                  <p className="mt-1 text-xs text-slate-500">Dev's repro: {BUGS[r.id].repro}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
