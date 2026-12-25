// Copies the Pyodide runtime files from node_modules into public/pyodide
// so the Python playground works even offline (no CDN needed).
import { existsSync, mkdirSync, copyFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'node_modules', 'pyodide');
const dest = join(root, 'public', 'pyodide');
const files = ['pyodide.mjs', 'pyodide.asm.mjs', 'pyodide.asm.wasm', 'python_stdlib.zip', 'pyodide-lock.json'];

if (!existsSync(src)) {
  console.warn('[copy-pyodide] node_modules/pyodide not found yet — skipping (run npm install).');
  process.exit(0);
}
mkdirSync(dest, { recursive: true });
let copied = 0;
for (const f of files) {
  const from = join(src, f);
  const to = join(dest, f);
  if (!existsSync(from)) { console.warn(`[copy-pyodide] missing ${f} in pyodide package`); continue; }
  if (existsSync(to) && statSync(to).size === statSync(from).size) continue;
  copyFileSync(from, to);
  copied++;
}
console.log(`[copy-pyodide] Pyodide runtime ready in public/pyodide (${copied} file(s) updated, ${readdirSync(dest).length} total).`);
