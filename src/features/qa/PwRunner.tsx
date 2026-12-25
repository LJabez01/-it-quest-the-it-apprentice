import { useEffect, useRef, useState } from 'react';
import type { BugId } from '../../types';
import { CodeEditor } from '../../components/CodeEditor';
import { Button, SimBadge } from '../../components/ui';
import { Icon } from '../../components/Icon';
import { useGameOptional } from '../../hooks/useGame';
import { ShopFrame, type ShopHandle } from './ShopFrame';
import { RC_BUGS } from './shopApp';
import { preloadPwRunner, runSpec, type PwHost, type PwRunResult } from './pwEngine';

export const PW_DEFAULT = `import { test, expect } from '@playwright/test';

test('login page shows the heading', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Log in to ShopLite' })).toBeVisible();
});
`;

export function hostFrom(handle: ShopHandle): PwHost | null {
  return handle.app && handle.doc && handle.win ? { app: handle.app, doc: handle.doc, win: handle.win } : null;
}

/** Beginner-friendly explanation for common runner errors. */
export function pwHint(message: string): string | null {
  if (/strict mode violation/.test(message)) return 'Your locator matched MORE THAN ONE element. Narrow it down: add a more specific name, chain from a parent (e.g. a list item filtered by its text), or use .first() only if any match is fine.';
  if (/forgot `await`/.test(message)) return 'Every Playwright action and every expect(locator) returns a Promise. Without await, the test moves on before it finishes.';
  if (/Timeout \d+ms exceeded/.test(message) && /no element matches/.test(message)) return 'Nothing on the page matched your locator. Check the spelling of the name/label against the page, and make sure you are on the right page (did the test log in / goto first?).';
  if (/not visible|not enabled/.test(message)) return 'The element exists but is not ready for this action (hidden or disabled). Playwright waits for it — and it never became ready.';
  if (/expect\(locator\)|expect\(page\)/.test(message) && /Received:/.test(message)) return 'The assertion kept retrying but the page never matched the expected value. Compare Expected vs Received — is it the app that is wrong (a bug!) or your expectation?';
  if (/expect\(received\)/.test(message)) return 'A plain value assertion failed. Compare Expected vs Received.';
  if (/is not defined/.test(message)) return 'A name is used that does not exist. Check spelling and capitalization, and that you imported test and expect.';
  if (/SyntaxError/.test(message)) return 'The code cannot be read — usually a missing bracket, parenthesis, quote, or comma near the line shown.';
  if (/is not supported in this browser-based runner/.test(message)) return null;
  if (/Cannot type text into input\[type=number\]/.test(message)) return 'This is a number field: fill it with digits in a string, like fill(\'2\').';
  return null;
}

export function PwResults({ result, running, current }: { result: PwRunResult | null; running?: boolean; current?: string }) {
  if (running)
    return (
      <div className="rounded-xl border border-slate-800 bg-black/70 p-3 font-mono text-xs text-slate-300" role="status" aria-live="polite">
        <Icon name="Loader2" className="mr-1 inline h-3.5 w-3.5 animate-spin" /> Running{current ? `: ${current}` : '...'}
      </div>
    );
  if (!result) return <div className="rounded-xl border border-slate-800 bg-black/60 p-3 font-mono text-xs text-slate-500">Test results will appear here. Press “Run tests” (or Ctrl+Enter in the editor).</div>;
  if (result.loadError) {
    const hint = pwHint(result.loadError.message);
    return (
      <div className="space-y-2" role="alert">
        <pre className="whitespace-pre-wrap rounded-xl border border-rose-500/40 bg-rose-500/10 p-3 font-mono text-xs text-rose-100">
          {result.loadError.message}
          {result.loadError.line ? `\n    at line ${result.loadError.line}` : ''}
        </pre>
        {hint && <p className="text-sm text-rose-100">💡 {hint}</p>}
      </div>
    );
  }
  const passed = result.tests.filter((t) => t.status === 'passed').length;
  const failed = result.tests.filter((t) => t.status === 'failed').length;
  const skipped = result.tests.filter((t) => t.status === 'skipped').length;
  return (
    <div className="space-y-2" aria-label="Test results">
      <div className="max-h-[28rem] space-y-2 overflow-auto rounded-xl border border-slate-800 bg-black/70 p-3 font-mono text-xs text-slate-200">
        <div className="text-slate-400">Running {result.tests.length} test{result.tests.length === 1 ? '' : 's'} using 1 worker · chromium (simulated){result.bugs.length ? ` · build with ${result.bugs.length} planted bug${result.bugs.length === 1 ? '' : 's'}` : ''}</div>
        {result.tests.map((t, i) => (
          <div key={i}>
            <div className={t.status === 'passed' ? 'text-emerald-300' : t.status === 'failed' ? 'text-rose-300' : 'text-slate-500'}>
              {t.status === 'passed' ? '  ✓' : t.status === 'failed' ? '  ✘' : '  -'} {i + 1} › {t.title} {t.status !== 'skipped' && <span className="text-slate-500">({t.duration}ms)</span>}
              {t.status === 'skipped' && <span className="text-slate-500"> (skipped)</span>}
            </div>
            {t.error && (
              <div className="ml-6 mt-1 space-y-1">
                <pre className="whitespace-pre-wrap text-rose-200">{t.error.message}{t.error.line ? `\n\n    at line ${t.error.line}` : ''}</pre>
                {pwHint(t.error.message) && <p className="font-sans text-[13px] text-amber-200">💡 {pwHint(t.error.message)}</p>}
              </div>
            )}
            {t.warnings.map((w, k) => (
              <p key={k} className="ml-6 mt-1 font-sans text-[13px] text-amber-300">⚠ {w}</p>
            ))}
            {t.steps.length > 0 && (
              <details className="ml-6 mt-1">
                <summary className="cursor-pointer text-slate-500 hover:text-slate-300">steps ({t.steps.length})</summary>
                <ol className="ml-4 list-decimal text-slate-400">
                  {t.steps.map((s, k) => (
                    <li key={k}>{s}</li>
                  ))}
                </ol>
              </details>
            )}
          </div>
        ))}
        {result.logs.length > 0 && (
          <div className="border-t border-slate-800 pt-2 text-slate-300">
            <div className="text-slate-500">console output:</div>
            {result.logs.map((l, i) => (
              <div key={i}>{l}</div>
            ))}
          </div>
        )}
        <div className="border-t border-slate-800 pt-2">
          {passed > 0 && <span className="text-emerald-300">{passed} passed </span>}
          {failed > 0 && <span className="text-rose-300">{failed} failed </span>}
          {skipped > 0 && <span className="text-slate-400">{skipped} skipped </span>}
          <span className="text-slate-500">({(result.duration / 1000).toFixed(1)}s)</span>
        </div>
      </div>
    </div>
  );
}

export function RunnerNotice() {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
      <SimBadge label="PLAYWRIGHT-STYLE RUNNER" />
      <span>Your test code really runs here, against the ShopLite demo page — using a browser-based subset of the Playwright API. Real Playwright runs in Node.js (<code className="text-cyan-200">npx playwright test</code>).</span>
    </div>
  );
}

/** Free playground: edit a spec, run it against the stable or buggy build, watch it drive the page. */
export function PwRunner({
  starter = PW_DEFAULT,
  bugs: fixedBugs,
  buildPicker = true,
  onEvent,
  frameHeight = 420,
}: {
  starter?: string;
  bugs?: BugId[];
  buildPicker?: boolean;
  onEvent?: (e: string) => void;
  frameHeight?: number;
}) {
  const game = useGameOptional();
  const [code, setCode] = useState(starter);
  const [build, setBuild] = useState<'stable' | 'rc'>('stable');
  const [watch, setWatch] = useState(false);
  const [running, setRunning] = useState(false);
  const [current, setCurrent] = useState('');
  const [result, setResult] = useState<PwRunResult | null>(null);
  const [notReady, setNotReady] = useState(false);
  const handle = useRef<ShopHandle>({ app: null, doc: null, win: null });
  const bugs = fixedBugs ?? (build === 'rc' ? RC_BUGS : []);

  useEffect(() => preloadPwRunner(), []);

  const run = async () => {
    if (running) return;
    const host = hostFrom(handle.current);
    if (!host) return setNotReady(true);
    setNotReady(false);
    setRunning(true);
    setCurrent('');
    const r = await runSpec(code, host, { bugs, slowMo: watch ? 300 : 0, onTestStart: setCurrent });
    setRunning(false);
    setResult(r);
    const ran = r.tests.filter((t) => t.status !== 'skipped');
    const green = !r.loadError && ran.length > 0 && ran.every((t) => t.status === 'passed');
    game?.recordPlaywright(code, green);
    onEvent?.('pw:run');
    if (r.loadError) onEvent?.('pw:error');
    else if (green) onEvent?.(bugs.length ? 'pw:pass-buggy' : 'pw:pass');
    else onEvent?.('pw:fail');
    if (r.tests.some((t) => t.error?.message.includes('strict mode violation'))) onEvent?.('pw:strict');
    if (r.tests.some((t) => t.warnings.some((w) => w.includes('no assertions')))) onEvent?.('pw:no-assert');
  };

  return (
    <div className="space-y-3">
      <RunnerNotice />
      <CodeEditor value={code} onChange={setCode} onRun={run} language="typescript" minRows={12} label="Playwright test editor (TypeScript)" />
      <div className="flex flex-wrap items-center gap-2">
        <Button icon={running ? 'Loader2' : 'Play'} onClick={run} disabled={running}>Run tests</Button>
        <label className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-2.5 py-1.5 text-sm text-slate-300">
          <input type="checkbox" checked={watch} onChange={(e) => setWatch(e.target.checked)} className="accent-violet-500" /> Watch mode (slow motion)
        </label>
        {buildPicker && !fixedBugs && (
          <label className="inline-flex items-center gap-2 text-sm text-slate-300">
            Build:
            <select value={build} onChange={(e) => setBuild(e.target.value as 'stable' | 'rc')} className="rounded-lg border border-slate-600 bg-slate-950 px-2 py-1.5 text-sm focus-ring" disabled={running}>
              <option value="stable">Stable v1.4 (fixed)</option>
              <option value="rc">Release candidate v1.5-rc (has bugs)</option>
            </select>
          </label>
        )}
        <Button variant="ghost" icon="RotateCcw" onClick={() => { setCode(starter); setResult(null); }} disabled={running}>Reset code</Button>
      </div>
      {notReady && <p className="text-sm text-amber-300" role="alert">The ShopLite preview is still loading — try again in a second.</p>}
      <div className="grid gap-3 xl:grid-cols-2">
        <div>
          <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">Browser preview (the page your test drives)</div>
          <ShopFrame bugs={bugs} handle={handle} height={frameHeight} locked={running} startPath="" onEvent={onEvent} />
        </div>
        <div>
          <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-400">Test report</div>
          <PwResults result={result} running={running} current={current} />
        </div>
      </div>
    </div>
  );
}
