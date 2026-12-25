import { useState } from 'react';
import { Button } from '../../components/ui';
import { Icon } from '../../components/Icon';

interface Req {
  id: string;
  text: string;
  keywords: string[];
  negative: boolean; // usually tested with negative cases
  cover: string; // coaching when linked but not clearly covered
}

export const LOGIN_REQS: Req[] = [
  { id: 'R1', text: 'A registered user with the correct email and password is taken to the Products page.', keywords: ['products', 'product page', 'logged in', 'redirect', 'greeting', 'hi, qa tester', 'success'], negative: false, cover: 'say where the user lands (the Products page) or what proves they are logged in.' },
  { id: 'R2', text: 'Email and Password are required. Leaving one empty shows an error under that field.', keywords: ['required', 'empty', 'blank'], negative: true, cover: 'mention the empty field and the "... is required." error.' },
  { id: 'R3', text: 'The email must be a valid format (name@domain.com).', keywords: ['valid email', 'invalid email', 'format', 'enter a valid', 'without @', 'no @', 'missing @'], negative: true, cover: 'use badly formatted email test data and expect the "Enter a valid email address." error.' },
  { id: 'R4', text: 'A wrong email or password shows "Invalid email or password." and the user stays on the login page.', keywords: ['invalid email or password', 'wrong password', 'incorrect password', 'wrong email', 'error message', 'stays on'], negative: true, cover: 'expect the exact "Invalid email or password." message.' },
  { id: 'R5', text: 'A locked account cannot log in and sees a message that the account is locked.', keywords: ['locked'], negative: true, cover: 'use locked@shoplite.test and expect the "locked" message.' },
  { id: 'R6', text: 'The password field hides the characters typed (masked).', keywords: ['masked', 'mask', 'hidden', 'hides', 'dots', 'asterisk', 'bullets', '•'], negative: false, cover: 'expect the characters to be masked (shown as dots).' },
];

interface TC {
  id: string;
  title: string;
  req: string;
  type: 'Positive' | 'Negative';
  pre: string;
  steps: string;
  data: string;
  expected: string;
  covers: boolean;
}

const VAGUE = /^(it\s+)?(should\s+)?(works?|work fine|works fine|ok(ay)?|pass(es|ed)?|success(ful)?|no errors?|correct|good)\.?$/i;
const EMPTY = { title: '', req: 'R1', type: 'Positive' as TC['type'], pre: '', steps: '', data: '', expected: '' };

/** Write manual test cases for the ShopLite login feature; coverage and quality are checked. */
export function TestCaseDesigner({ onEvent }: { onEvent?: (e: string) => void }) {
  const [cases, setCases] = useState<TC[]>([]);
  const [f, setF] = useState(EMPTY);
  const [msg, setMsg] = useState<{ tone: 'ok' | 'bad' | 'info'; text: string } | null>(null);
  const [example, setExample] = useState(false);

  const covered = new Set(cases.filter((c) => c.covers).map((c) => c.req));

  const add = () => {
    const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
    const steps = f.steps.split('\n').map((l) => l.trim()).filter(Boolean);
    if (words(f.title) < 3) return setMsg({ tone: 'bad', text: 'Write a specific title (3+ words) that says what is being checked, e.g. "Login fails with wrong password".' });
    if (steps.length < 2) return setMsg({ tone: 'bad', text: 'Write at least 2 steps, one per line, as actions: "1. Open the login page", "2. Enter ...", "3. Click Log in".' });
    if (!f.data.trim() && ['R1', 'R3', 'R4', 'R5'].includes(f.req)) return setMsg({ tone: 'bad', text: 'Add the test data you will use (e.g. email and password). A test case must be repeatable by someone else with the same data.' });
    if (words(f.expected) < 4 || VAGUE.test(f.expected.trim())) return setMsg({ tone: 'bad', text: 'The expected result must be observable and specific: what exactly will the tester SEE? e.g. "The message \'Invalid email or password.\' appears and the user stays on the login page." — "It works" cannot pass or fail.' });
    const req = LOGIN_REQS.find((r) => r.id === f.req)!;
    const text = `${f.title} ${f.steps} ${f.data} ${f.expected}`.toLowerCase();
    const covers = req.keywords.some((k) => text.includes(k));
    const nextNo = cases.reduce((m, c) => Math.max(m, Number(c.id.slice(3))), 0) + 1;
    const tc: TC = { id: `TC-${String(nextNo).padStart(3, '0')}`, ...f, covers };
    const next = [...cases, tc];
    setCases(next);
    setF({ ...EMPTY, req: f.req });
    const notes: string[] = [];
    if (!covers) notes.push(`Added — but it does not clearly verify ${req.id} yet: ${req.cover}`);
    else notes.push(`${tc.id} added and it covers ${req.id}. ✅`);
    if (req.negative && f.type === 'Positive') notes.push(`Note: ${req.id} is about invalid input, so this is usually a **Negative** test case.`);
    if (!req.negative && f.type === 'Negative' && req.id === 'R1') notes.push('Note: a successful login with valid data is a **Positive** test case.');
    setMsg({ tone: covers ? 'ok' : 'info', text: notes.join(' ') });
    onEvent?.('tc:added');
    if (f.type === 'Negative') onEvent?.('tc:negative');
    else onEvent?.('tc:positive');
    const nCovered = new Set(next.filter((c) => c.covers).map((c) => c.req)).size;
    for (let n = 1; n <= nCovered; n++) onEvent?.(`tc:coverage:${n}`);
    if (nCovered === LOGIN_REQS.length) onEvent?.('tc:all');
  };

  const inputCls = 'w-full rounded-lg border border-slate-600 bg-slate-950 px-2.5 py-1.5 text-sm text-slate-100 focus-ring';
  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-slate-700 bg-slate-900/60 p-3">
        <div className="mb-2 text-sm font-semibold text-white"><Icon name="ScrollText" className="mr-1 inline h-4 w-4 text-cyan-300" /> Requirements — ShopLite Login (user story SL-12)</div>
        <ul className="space-y-1 text-sm">
          {LOGIN_REQS.map((r) => (
            <li key={r.id} className={`flex gap-2 ${covered.has(r.id) ? 'text-emerald-300' : 'text-slate-300'}`}>
              <Icon name={covered.has(r.id) ? 'CheckCircle2' : 'Target'} className="mt-0.5 h-4 w-4 shrink-0" />
              <span><b>{r.id}</b> {r.text}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-slate-400">Coverage: <b className="text-white">{covered.size}/{LOGIN_REQS.length}</b> requirements have at least one test case that clearly checks them. Test data: qa@shoplite.test / Test@123 (valid), locked@shoplite.test (locked).</p>
      </div>

      <form
        className="grid gap-2 rounded-xl border border-slate-700 bg-slate-900/60 p-3 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
        aria-label="New test case"
      >
        <label className="block text-xs text-slate-400 sm:col-span-2">Title<input className={inputCls} value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="e.g. Login fails with wrong password" /></label>
        <label className="block text-xs text-slate-400">Requirement
          <select className={inputCls} value={f.req} onChange={(e) => setF({ ...f, req: e.target.value })}>
            {LOGIN_REQS.map((r) => <option key={r.id} value={r.id}>{r.id}</option>)}
          </select>
        </label>
        <label className="block text-xs text-slate-400">Type
          <select className={inputCls} value={f.type} onChange={(e) => setF({ ...f, type: e.target.value as TC['type'] })}>
            <option>Positive</option>
            <option>Negative</option>
          </select>
        </label>
        <label className="block text-xs text-slate-400 sm:col-span-2">Preconditions<input className={inputCls} value={f.pre} onChange={(e) => setF({ ...f, pre: e.target.value })} placeholder="e.g. User is logged out; the account exists" /></label>
        <label className="block text-xs text-slate-400">Steps (one per line)<textarea className={inputCls} rows={4} value={f.steps} onChange={(e) => setF({ ...f, steps: e.target.value })} placeholder={'1. Open /login\n2. Enter the email and password\n3. Click Log in'} /></label>
        <div className="space-y-2">
          <label className="block text-xs text-slate-400">Test data<textarea className={inputCls} rows={1} value={f.data} onChange={(e) => setF({ ...f, data: e.target.value })} placeholder="e.g. qa@shoplite.test / Wrong123" /></label>
          <label className="block text-xs text-slate-400">Expected result<textarea className={inputCls} rows={2} value={f.expected} onChange={(e) => setF({ ...f, expected: e.target.value })} placeholder="What exactly the tester should see" /></label>
        </div>
        <div className="flex flex-wrap gap-2 sm:col-span-2">
          <Button type="submit" size="sm" icon="Plus">Add test case</Button>
          <Button size="sm" variant="ghost" icon="Eye" onClick={() => setExample((x) => !x)} aria-expanded={example}>{example ? 'Hide' : 'Show'} an example</Button>
        </div>
      </form>
      {example && (
        <div className="anim-up rounded-xl border border-violet-500/30 bg-violet-500/10 p-3 text-sm text-slate-200">
          <b>Example (R4, Negative)</b> — <i>Login fails with a wrong password</i><br />
          Preconditions: the account qa@shoplite.test exists; user is logged out.<br />
          Steps: 1. Open /login · 2. Enter the email and the wrong password · 3. Click Log in<br />
          Test data: qa@shoplite.test / Wrong123<br />
          Expected: The message "Invalid email or password." appears and the user stays on the login page.
        </div>
      )}
      {msg && (
        <div className={`anim-up rounded-xl border p-3 text-sm ${msg.tone === 'ok' ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-100' : msg.tone === 'bad' ? 'border-rose-500/40 bg-rose-500/10 text-rose-100' : 'border-sky-500/40 bg-sky-500/10 text-sky-100'}`} role="status" aria-live="polite">
          {msg.text.replace(/\*\*/g, '')}
        </div>
      )}
      {cases.length > 0 && (
        <div className="overflow-x-auto rounded-xl border border-slate-700">
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Your test cases</caption>
            <thead className="bg-slate-800/70 text-xs uppercase text-slate-400">
              <tr><th className="p-2">ID</th><th className="p-2">Title</th><th className="p-2">Req</th><th className="p-2">Type</th><th className="p-2">Covers?</th><th className="p-2"><span className="sr-only">Actions</span></th></tr>
            </thead>
            <tbody>
              {cases.map((c) => (
                <tr key={c.id} className="border-t border-slate-800">
                  <td className="p-2 font-mono text-xs text-slate-400">{c.id}</td>
                  <td className="p-2 text-slate-200">{c.title}</td>
                  <td className="p-2 text-slate-300">{c.req}</td>
                  <td className="p-2 text-slate-300">{c.type}</td>
                  <td className="p-2">{c.covers ? <span className="text-emerald-300">Yes</span> : <span className="text-amber-300">Not clearly</span>}</td>
                  <td className="p-2">
                    <button type="button" className="text-slate-400 hover:text-rose-300 focus-ring" aria-label={`Delete ${c.id}`} onClick={() => setCases(cases.filter((x) => x.id !== c.id))}>
                      <Icon name="Trash2" className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
