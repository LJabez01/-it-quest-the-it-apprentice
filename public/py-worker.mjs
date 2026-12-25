// IT QUEST Python worker — REAL Python (Pyodide/WebAssembly) runs here,
// inside your own browser. No code is sent to any server.
let pyodide = null;
let loadError = null;
const decoder = new TextDecoder();
const errDecoder = new TextDecoder();

async function init() {
  const localIndex = new URL('./pyodide/', self.location.href).href;
  try {
    const mod = await import(localIndex + 'pyodide.mjs');
    pyodide = await mod.loadPyodide({ indexURL: localIndex });
    self.postMessage({ type: 'ready', source: 'local' });
  } catch (err) {
    loadError = String(err && err.message ? err.message : err);
    self.postMessage({ type: 'load-error', error: loadError });
  }
}
const ready = init();

function runOne(code, ns) {
  return pyodide.runPythonAsync(code, { globals: ns, filename: '<your code>' });
}

self.onmessage = async (e) => {
  const msg = e.data;
  if (msg.type !== 'run') return;
  await ready;
  if (!pyodide) {
    self.postMessage({ type: 'result', id: msg.id, ok: false, stdout: '', stderr: '', error: 'Python engine failed to load: ' + loadError, tests: [] });
    return;
  }
  let stdout = '';
  let stderr = '';
  const inputLines = (msg.stdin || '').split(/\r?\n/);
  if (inputLines.length && inputLines[inputLines.length - 1] === '') inputLines.pop();
  let inputIndex = 0;
  // 'write' mode: output appears immediately (including input() prompts without a newline).
  pyodide.setStdout({ write: (buf) => { stdout += decoder.decode(buf, { stream: true }); return buf.length; } });
  pyodide.setStderr({ write: (buf) => { stderr += errDecoder.decode(buf, { stream: true }); return buf.length; } });
  pyodide.setStdin({
    stdin: () => {
      if (inputIndex < inputLines.length) {
        const line = inputLines[inputIndex++];
        stdout += line + '\n'; // echo the input so it shows in the output, like a real terminal
        return line;
      }
      return null; // EOF -> EOFError when there is not enough input
    },
  });
  const ns = pyodide.globals.get('dict')();
  let ok = true;
  let error = '';
  try {
    await runOne(msg.code, ns);
  } catch (err) {
    ok = false;
    error = String(err && err.message ? err.message : err);
  }
  const tests = [];
  if (ok && Array.isArray(msg.tests)) {
    const savedOut = stdout;
    ns.set('_output', stdout); // so tests can check the printed output
    for (const t of msg.tests) {
      try {
        await runOne(t.code, ns);
        tests.push({ desc: t.desc, passed: true });
      } catch (err) {
        const m = String(err && err.message ? err.message : err);
        const last = m.trim().split('\n').pop();
        tests.push({ desc: t.desc, passed: false, message: last });
      }
    }
    stdout = savedOut; // test output is not mixed into the learner's output
  }
  try { ns.destroy(); } catch (_) {}
  self.postMessage({ type: 'result', id: msg.id, ok, stdout, stderr, error, tests });
};
