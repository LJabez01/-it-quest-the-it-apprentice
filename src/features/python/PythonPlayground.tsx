import { useEffect, useRef, useState } from 'react';
import { CodeEditor } from '../../components/CodeEditor';
import { Button, Spinner } from '../../components/ui';
import { Icon } from '../../components/Icon';
import { useGameOptional } from '../../hooks/useGame';
import { ensurePython, explainPythonError, getPyLoadError, getPyStatus, onPyStatus, runPython, type PyResult, type PyStatus } from './pythonRunner';

export function usePyStatus(): PyStatus {
  const [s, setS] = useState<PyStatus>(getPyStatus());
  useEffect(() => {
    const off = onPyStatus(setS);
    ensurePython();
    setS(getPyStatus());
    return () => {
      off();
    };
  }, []);
  return s;
}

export function PyStatusBadge() {
  const s = usePyStatus();
  if (s === 'ready') return <span className="inline-flex items-center gap-1 text-xs text-emerald-300"><Icon name="CheckCircle2" className="h-3.5 w-3.5" /> Python 3 (Pyodide) ready</span>;
  if (s === 'error') return <span className="text-xs text-rose-300">Python engine error: {getPyLoadError()}</span>;
  return <Spinner label="Loading the Python engine (the first load takes a few seconds)..." />;
}

export function PyOutput({ result }: { result: PyResult | null }) {
  if (!result) return <div className="rounded-lg border border-slate-800 bg-black/60 p-3 font-mono text-xs text-slate-500">Output will appear here...</div>;
  const err = !result.ok && !result.timeout ? explainPythonError(result.error) : null;
  return (
    <div className="space-y-2">
      <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-lg border border-slate-800 bg-black/70 p-3 font-mono text-xs text-slate-100" aria-label="Program output">
        {result.stdout || (result.ok ? '(no output — use print() to see something)' : '')}
        {result.stderr && <span className="text-amber-300">{result.stderr}</span>}
      </pre>
      {result.timeout && (
        <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm text-amber-100" role="alert">
          <b>⏱ The code was stopped after 5 seconds.</b> There is probably an <b>infinite loop</b> — a loop whose condition never changes (e.g. <code>while True</code> without a <code>break</code>, or a counter you forgot to increase). The Python engine was restarted.
        </div>
      )}
      {err && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 text-sm text-rose-100" role="alert">
          <div className="font-semibold">❌ {err.title}{err.line ? ` on line ${err.line}` : ''}</div>
          <div className="mt-1 font-mono text-xs text-rose-200/80">{err.last}</div>
          <div className="mt-2 text-rose-50">💡 {err.explanation}</div>
        </div>
      )}
    </div>
  );
}

export function PythonPlayground({ starterCode = 'print("Hello, IT Quest!")\n', stdin: initialStdin = '', onEvent, tall }: { starterCode?: string; stdin?: string; onEvent?: (e: string) => void; tall?: boolean }) {
  const game = useGameOptional();
  const status = usePyStatus();
  const [code, setCode] = useState(starterCode);
  const [stdin, setStdin] = useState(initialStdin);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<PyResult | null>(null);
  const successCount = useRef(0);

  const run = async () => {
    setRunning(true);
    const r = await runPython(code, stdin);
    setRunning(false);
    setResult(r);
    if (r.timeout) onEvent?.('py:timeout');
    if (r.ok) {
      successCount.current++;
      onEvent?.('py:run-success');
      if (successCount.current >= 2) onEvent?.('py:run-success-2');
    } else onEvent?.('py:run-error');
    game?.recordPython(code, r.ok);
  };

  return (
    <div className="space-y-3 rounded-xl border border-slate-700 bg-slate-950/50 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
        <span className="flex items-center gap-2"><Icon name="Code2" className="h-4 w-4 text-blue-300" /> <span><b className="text-blue-300">Real Python</b> in your browser (Pyodide/WebAssembly). No code is sent to any server.</span></span>
        <PyStatusBadge />
      </div>
      <CodeEditor value={code} onChange={setCode} onRun={run} language="python" minRows={tall ? 16 : 9} label="Python code editor" />
      <details className="rounded-lg border border-slate-800 bg-slate-900/50 p-2 text-xs" open={!!initialStdin}>
        <summary className="cursor-pointer font-semibold text-slate-300">Program input (stdin) — for input()</summary>
        <p className="mt-1 text-slate-500">One line per <code>input()</code> call.</p>
        <textarea value={stdin} onChange={(e) => setStdin(e.target.value)} rows={3} className="mt-1 w-full rounded border border-slate-700 bg-slate-950 p-2 font-mono text-slate-100 focus-ring" aria-label="Program input (stdin)" />
      </details>
      <div className="flex flex-wrap items-center gap-2">
        <Button icon={running ? 'Loader2' : 'Play'} onClick={run} disabled={running || status === 'error'}>{running ? (status === 'loading' ? 'Waiting for Python...' : 'Running...') : 'Run code'}</Button>
        <span className="hidden text-xs text-slate-500 sm:inline">Ctrl+Enter</span>
        <Button variant="ghost" icon="RotateCcw" onClick={() => { setCode(starterCode); setStdin(initialStdin); setResult(null); }}>Reset code</Button>
        {result && <span className="text-xs text-slate-500">{(result.ms / 1000).toFixed(2)}s</span>}
      </div>
      <PyOutput result={result} />
    </div>
  );
}
