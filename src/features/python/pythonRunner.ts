// Main-thread bridge to the Python Web Worker (Pyodide).
// Python runs on a separate thread so the UI never freezes,
// and so infinite loops can be stopped with a timeout.

export type PyStatus = 'idle' | 'loading' | 'ready' | 'error';

export interface PyTestResult {
  desc: string;
  passed: boolean;
  message?: string;
}

export interface PyResult {
  ok: boolean;
  stdout: string;
  stderr: string;
  error: string;
  tests: PyTestResult[];
  timeout?: boolean;
  ms: number;
}

const TIMEOUT_MS = 5000;

let worker: Worker | null = null;
let status: PyStatus = 'idle';
let loadError = '';
let nextId = 1;
const listeners = new Set<(s: PyStatus) => void>();
const pending = new Map<number, (r: Omit<PyResult, 'ms'>) => void>();
let readyResolvers: (() => void)[] = [];

function setStatus(s: PyStatus) {
  status = s;
  listeners.forEach((l) => l(s));
}

function workerUrl() {
  return new URL(`${import.meta.env.BASE_URL}py-worker.mjs`, window.location.href).href;
}

function spawn() {
  setStatus('loading');
  worker = new Worker(workerUrl(), { type: 'module' });
  worker.onmessage = (e: MessageEvent) => {
    const msg = e.data;
    if (msg.type === 'ready') {
      setStatus('ready');
      readyResolvers.forEach((r) => r());
      readyResolvers = [];
    } else if (msg.type === 'load-error') {
      loadError = msg.error;
      setStatus('error');
      readyResolvers.forEach((r) => r());
      readyResolvers = [];
    } else if (msg.type === 'result') {
      const cb = pending.get(msg.id);
      if (cb) {
        pending.delete(msg.id);
        cb(msg);
      }
    }
  };
  worker.onerror = (e) => {
    loadError = e.message || 'Could not load the Python worker.';
    setStatus('error');
    readyResolvers.forEach((r) => r());
    readyResolvers = [];
  };
}

export function ensurePython(): Promise<void> {
  if (!worker) spawn();
  if (status === 'ready' || status === 'error') return Promise.resolve();
  return new Promise((res) => readyResolvers.push(res));
}

export function getPyStatus(): PyStatus {
  return status;
}
export function getPyLoadError(): string {
  return loadError;
}
export function onPyStatus(cb: (s: PyStatus) => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function restartPython() {
  worker?.terminate();
  worker = null;
  pending.clear();
  spawn();
}

export async function runPython(code: string, stdin = '', tests?: { desc: string; code: string }[]): Promise<PyResult> {
  await ensurePython();
  if (status === 'error' || !worker) {
    return { ok: false, stdout: '', stderr: '', error: `Could not load the Python engine (Pyodide): ${loadError}`, tests: [], ms: 0 };
  }
  const id = nextId++;
  const t0 = performance.now();
  const w = worker;
  return new Promise((resolve) => {
    const timer = window.setTimeout(() => {
      if (!pending.has(id)) return;
      pending.delete(id);
      // Infinite loop or too slow — terminate and restart the worker.
      w.terminate();
      worker = null;
      spawn();
      resolve({ ok: false, stdout: '', stderr: '', error: 'TimeoutError', tests: [], timeout: true, ms: performance.now() - t0 });
    }, TIMEOUT_MS);
    pending.set(id, (r) => {
      window.clearTimeout(timer);
      resolve({ ...r, ms: performance.now() - t0 });
    });
    w.postMessage({ type: 'run', id, code, stdin, tests });
  });
}

/** Beginner-friendly explanations of Python errors. */
export function explainPythonError(raw: string): { title: string; line: number | null; explanation: string; last: string } {
  const lines = raw.trim().split('\n');
  const last = lines[lines.length - 1] || raw;
  let line: number | null = null;
  for (const l of lines) {
    const m = l.match(/File "<(?:your code|exec)>", line (\d+)/);
    if (m) line = Number(m[1]);
  }
  const type = (last.match(/^(\w+Error|\w+Exception|KeyboardInterrupt)/) || [])[1] || 'Error';
  const map: Record<string, string> = {
    SyntaxError: 'Something is wrong with the code\'s "grammar" — e.g. a missing colon (:) after if/for/def, an unclosed quote or parenthesis, or a misspelled keyword.',
    IndentationError: 'The indentation (leading spaces) is wrong. In Python, code inside an if/for/def must be indented consistently (usually 4 spaces).',
    NameError: 'You used a variable or function that has not been defined yet — or it is misspelled (Python is case-sensitive: `Total` ≠ `total`). If you meant text, put it in quotes.',
    TypeError: 'The data types do not match — e.g. adding a string and an int (`"RAM: " + 8`). Use `str()` or `int()` to convert, or check the number of arguments in the function call.',
    ValueError: 'The type is right but the value is not valid — e.g. `int("abc")`. Use try/except ValueError for user input.',
    ZeroDivisionError: 'You divided by zero. Check whether the divisor is zero before dividing, or use try/except ZeroDivisionError.',
    IndexError: 'Your index is past the end of the list. Remember: indexes start at 0, and the last one is len(list) - 1.',
    KeyError: 'That key does not exist in the dictionary. Check the spelling, or use `.get(key, default)`.',
    AttributeError: 'The object has no such method/attribute — e.g. `.append` on a string. Check the data type and spelling.',
    EOFError: 'The code called `input()` but the "Program input (stdin)" box has run out of lines. Add another line to stdin — one line per input().',
    AssertionError: 'An assertion (check) failed.',
    RecursionError: 'A function calling itself went too deep — it may be missing a stopping condition.',
    ModuleNotFoundError: 'The module you imported is not available in this browser Python environment. Only the standard library is supported here.',
    UnboundLocalError: 'A variable inside a function was used before it was given a value.',
  };
  return { title: type, line, explanation: map[type] ?? 'An error happened while the code was running. Read the last line of the error message — that is usually where the cause is.', last };
}
