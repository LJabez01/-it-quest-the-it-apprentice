import { useCallback, useEffect, useRef, useState } from 'react';
import type { Database, QueryExecResult } from 'sql.js';
import { createSampleDb, runSql } from './sqlEngine';
import { TABLE_INFO } from '../../data/sampleDb';
import { CodeEditor } from '../../components/CodeEditor';
import { Button, Spinner } from '../../components/ui';
import { Icon } from '../../components/Icon';
import { useGameOptional } from '../../hooks/useGame';

const KEYWORDS = ['where', 'like', 'and', 'or', 'join', 'group by', 'order by', 'update', 'insert', 'delete', 'count'];

export function ResultTable({ result, max = 200 }: { result: { columns: string[]; values: unknown[][] }; max?: number }) {
  if (!result.columns.length) return null;
  return (
    <div className="overflow-auto rounded-lg border border-slate-700" style={{ maxHeight: 320 }}>
      <table className="w-full text-left text-xs">
        <thead className="sticky top-0 bg-slate-800 text-slate-200">
          <tr>
            {result.columns.map((c, i) => (
              <th key={i} scope="col" className="whitespace-nowrap px-3 py-2 font-semibold">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody className="font-mono">
          {result.values.slice(0, max).map((r, i) => (
            <tr key={i} className="border-t border-slate-800 odd:bg-slate-900/50">
              {r.map((v, j) => (
                <td key={j} className="whitespace-nowrap px-3 py-1.5">{v === null ? <span className="italic text-slate-500">NULL</span> : String(v)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {result.values.length > max && <div className="p-2 text-xs text-slate-400">Showing the first {max} of {result.values.length} rows.</div>}
    </div>
  );
}

export function SchemaPanel() {
  return (
    <div className="grid gap-2 sm:grid-cols-2">
      {TABLE_INFO.map((t) => (
        <div key={t.name} className="rounded-lg border border-slate-700 bg-slate-900/60 p-2 text-xs">
          <div className="font-mono font-semibold text-emerald-300">{t.name}</div>
          <div className="mb-1 text-slate-400">{t.description}</div>
          <ul className="space-y-0.5 font-mono">
            {t.columns.map((c) => (
              <li key={c.name} className="flex flex-wrap gap-x-2">
                <span className="text-slate-100">{c.name}</span>
                <span className="text-slate-500">{c.type}</span>
                {c.note && <span className={c.note.includes('PRIMARY') ? 'text-amber-300' : 'text-cyan-300'}>{c.note}</span>}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function SqlPlayground({ initialQuery = 'SELECT * FROM employees;', examples = [], onEvent, tall }: { initialQuery?: string; examples?: string[]; onEvent?: (e: string) => void; tall?: boolean }) {
  const game = useGameOptional();
  const dbRef = useRef<Database | null>(null);
  const [ready, setReady] = useState(false);
  const [loadErr, setLoadErr] = useState('');
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<QueryExecResult[] | null>(null);
  const [info, setInfo] = useState<{ tone: 'ok' | 'err'; text: string; raw?: string } | null>(null);
  const [showSchema, setShowSchema] = useState(false);

  const load = useCallback(async () => {
    try {
      setReady(false);
      dbRef.current?.close();
      dbRef.current = await createSampleDb();
      setReady(true);
    } catch (e) {
      setLoadErr(e instanceof Error ? e.message : String(e));
    }
  }, []);

  useEffect(() => {
    load();
    return () => {
      dbRef.current?.close();
      dbRef.current = null;
    };
  }, [load]);

  const run = () => {
    if (!dbRef.current) return;
    const r = runSql(dbRef.current, query);
    if (!r.ok) {
      setResults(null);
      setInfo({ tone: 'err', text: r.friendly ?? 'There was an error.', raw: r.error });
      onEvent?.('sql:run-error');
      return;
    }
    setResults(r.results);
    const isDml = /^\s*(insert|update|delete)/im.test(query);
    const rowCount = r.results.reduce((a, x) => a + x.values.length, 0);
    setInfo({ tone: 'ok', text: r.results.length ? `✓ Success — ${rowCount} row(s) returned (${r.ms.toFixed(1)} ms).` : isDml ? `✓ Success — ${r.changes} row(s) affected.${r.changes > 3 && /^\s*(update|delete)/i.test(query) && !/\bwhere\b/i.test(query) ? ' ⚠️ No WHERE! Every row was hit.' : ''}` : '✓ Success.' });
    onEvent?.('sql:run-success');
    const lower = query.toLowerCase().replace(/'[^']*'/g, "''");
    KEYWORDS.forEach((k) => {
      if (new RegExp(`\\b${k.replace(' ', '\\s+')}\\b`).test(lower)) onEvent?.(`sql:used:${k}`);
    });
    game?.recordSql(query);
  };

  const reset = async () => {
    await load();
    setResults(null);
    setInfo({ tone: 'ok', text: '↺ The database was reset to the original sample data.' });
    onEvent?.('sql:reset');
  };

  if (loadErr) return <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-200">Could not load the SQLite engine: {loadErr}</div>;

  return (
    <div className="space-y-3 rounded-xl border border-slate-700 bg-slate-950/50 p-3">
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
        <Icon name="Database" className="h-4 w-4 text-emerald-300" />
        <span><b className="text-emerald-300">Real SQLite</b> (sql.js/WebAssembly) — the Bayanihan Corp. sample database. It runs only in your browser.</span>
      </div>
      {examples.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          <span className="self-center text-xs text-slate-500">Examples:</span>
          {examples.map((ex) => (
            <button key={ex} type="button" onClick={() => setQuery(ex)} className="max-w-full truncate rounded border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-slate-300 hover:border-emerald-500/60 focus-ring" title={ex}>
              {ex.split('\n')[0]}{ex.includes('\n') ? ' …' : ''}
            </button>
          ))}
        </div>
      )}
      <CodeEditor value={query} onChange={setQuery} onRun={run} language="sql" minRows={tall ? 10 : 5} label="SQL query editor" />
      <div className="flex flex-wrap items-center gap-2">
        <Button icon="Play" onClick={run} disabled={!ready}>Run query</Button>
        <span className="hidden text-xs text-slate-500 sm:inline">Ctrl+Enter</span>
        <Button variant="secondary" icon="Table" onClick={() => { setShowSchema((s) => !s); if (!showSchema) onEvent?.('sql:schema'); }} aria-expanded={showSchema}>
          {showSchema ? 'Hide Schema' : 'Schema'}
        </Button>
        <Button variant="ghost" icon="RotateCcw" onClick={reset}>Reset database</Button>
        {!ready && <Spinner label="Loading SQLite..." />}
      </div>
      {showSchema && <SchemaPanel />}
      {info && (
        <div className={`rounded-lg border p-2 text-sm ${info.tone === 'ok' ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200' : 'border-rose-500/40 bg-rose-500/10 text-rose-200'}`} role="status">
          {info.text}
          {info.raw && <div className="mt-1 font-mono text-[11px] text-rose-300/70">Original error: {info.raw}</div>}
        </div>
      )}
      {results && results.map((r, i) => <ResultTable key={i} result={r} />)}
    </div>
  );
}
