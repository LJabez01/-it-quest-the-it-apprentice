// Real SQL execution using SQLite (sql.js / WebAssembly). No fake results.
import initSqlJs, { type Database, type QueryExecResult, type SqlJsStatic } from 'sql.js';
import wasmUrl from 'sql.js/dist/sql-wasm-browser.wasm?url';
import { SCHEMA_SQL, SEED_SQL } from '../../data/sampleDb';
import type { Challenge } from '../../types';

let sqlPromise: Promise<SqlJsStatic> | null = null;

export function getSql(): Promise<SqlJsStatic> {
  if (!sqlPromise) {
    sqlPromise = initSqlJs({ locateFile: () => wasmUrl }).catch((e) => {
      sqlPromise = null;
      throw e;
    });
  }
  return sqlPromise;
}

export async function createSampleDb(): Promise<Database> {
  const SQL = await getSql();
  const db = new SQL.Database();
  db.exec(SCHEMA_SQL);
  db.exec(SEED_SQL);
  return db;
}

export interface RunOutcome {
  ok: boolean;
  results: QueryExecResult[];
  changes: number;
  error?: string;
  friendly?: string;
  ms: number;
}

export function runSql(db: Database, sql: string): RunOutcome {
  const t0 = performance.now();
  try {
    const results = db.exec(sql);
    const changes = db.getRowsModified();
    return { ok: true, results, changes, ms: performance.now() - t0 };
  } catch (e) {
    const error = e instanceof Error ? e.message : String(e);
    return { ok: false, results: [], changes: 0, error, friendly: friendlySqlError(error, sql), ms: performance.now() - t0 };
  }
}

/** Turns SQLite error messages into beginner-friendly explanations. */
export function friendlySqlError(msg: string, sql: string): string {
  const m = msg.toLowerCase();
  let match: RegExpMatchArray | null;
  if ((match = msg.match(/no such table: (\S+)/i)))
    return `There is no table named "${match[1]}". Check the spelling — the available tables are: departments, employees, projects, assignments, assets, tickets.`;
  if ((match = msg.match(/no such column: (\S+)/i)))
    return `There is no column named "${match[1]}". Check the Schema panel for the correct column names. Remember: text values must be in 'single quotes' — without quotes, SQL thinks it is a column name.`;
  if (m.includes('incomplete input'))
    return 'Your query is incomplete — there may be an unclosed quote (\') or parenthesis, or the statement is unfinished.';
  if ((match = msg.match(/near "([^"]+)": syntax error/i)))
    return `There is a syntax error near "${match[1]}". Check the spelling of the keywords (SELECT, FROM, WHERE), the commas between columns, and the quotes.`;
  if (m.includes('unique constraint failed'))
    return 'There is a duplicate value in a column that must be UNIQUE (e.g. the primary key, email, or asset_tag). Use a different value.';
  if (m.includes('foreign key constraint failed'))
    return 'FOREIGN KEY error: the value you used has no match in the related table (e.g. a department that does not exist), or other records are still linked to it.';
  if (m.includes('not null constraint failed'))
    return 'A required column is empty (NOT NULL). Give every required column a value.';
  if (m.includes('ambiguous column name'))
    return 'The column is ambiguous — two tables have a column with that name. Add the table name or alias, e.g. employees.name or e.name.';
  if (m.includes('misuse of aggregate'))
    return 'An aggregate function (COUNT, SUM, AVG) is used incorrectly. With GROUP BY, use HAVING for conditions on an aggregate.';
  if (m.includes('values were supplied') || m.includes('has') && m.includes('columns but'))
    return 'The number of columns and values in your INSERT do not match. Make sure the counts are the same.';
  if (!sql.trim()) return 'No query was typed. Type a SQL statement first.';
  return `SQL error: ${msg}`;
}

// ---------------- Grading ----------------

type Row = (string | number | Uint8Array | null)[];

function canonValue(v: string | number | Uint8Array | null): string {
  if (v === null) return 'NULL';
  if (typeof v === 'number') return Number.isInteger(v) ? String(v) : String(Math.round(v * 1e6) / 1e6);
  if (v instanceof Uint8Array) return '[blob]';
  const n = Number(v);
  if (v.trim() !== '' && !Number.isNaN(n) && /^-?\d+(\.\d+)?$/.test(v.trim())) return canonValue(n);
  return v;
}

function lastResult(results: QueryExecResult[]): { columns: string[]; values: Row[] } {
  const r = results[results.length - 1];
  return r ? { columns: r.columns, values: r.values as Row[] } : { columns: [], values: [] };
}

function rowsEqual(a: Row[], b: Row[], orderMatters: boolean, sortCells: boolean): boolean {
  const key = (r: Row) => {
    const cells = r.map(canonValue);
    if (sortCells) cells.sort();
    return JSON.stringify(cells);
  };
  const ka = a.map(key);
  const kb = b.map(key);
  if (!orderMatters) {
    ka.sort();
    kb.sort();
  }
  return ka.length === kb.length && ka.every((v, i) => v === kb[i]);
}

function hasKeyword(sql: string, kw: string): boolean {
  const s = ' ' + sql.toUpperCase().replace(/'[^']*'/g, "''").replace(/\s+/g, ' ') + ' ';
  return new RegExp(`[^A-Z_]${kw.toUpperCase().replace(/\s+/g, '\\s+')}[^A-Z_]`).test(s);
}

export interface SqlGrade {
  passed: boolean;
  message: string;
  /** true for a syntax/runtime error — not counted as a wrong attempt */
  error?: boolean;
  userResult?: { columns: string[]; values: Row[] };
}

export async function gradeSql(ch: Extract<Challenge, { kind: 'sql' }>, userSql: string): Promise<SqlGrade> {
  const sql = userSql.trim();
  if (!sql) return { passed: false, error: true, message: 'Type a query before submitting.' };
  for (const kw of ch.mustInclude ?? []) {
    if (!hasKeyword(sql, kw)) return { passed: false, message: `For this challenge, you need to use **${kw}**.` };
  }
  for (const kw of ch.mustNotInclude ?? []) {
    if (hasKeyword(sql, kw)) return { passed: false, message: `Don't use **${kw}** in this challenge.` };
  }

  const userDb = await createSampleDb();
  const refDb = await createSampleDb();
  try {
    const u = runSql(userDb, sql);
    if (!u.ok) return { passed: false, error: true, message: u.friendly ?? 'There is an error in the query.' };
    const r = runSql(refDb, ch.expected);
    if (!r.ok) return { passed: false, message: 'Internal error in the reference query. (This is a bug in the lesson — sorry!)' };

    if (ch.mode === 'select') {
      const ur = lastResult(u.results);
      const rr = lastResult(r.results);
      if (!u.results.length) return { passed: false, message: 'Your query returned no result set. This challenge needs a **SELECT** that returns data.' };
      if (ur.columns.length !== rr.columns.length)
        return { passed: false, userResult: ur, message: `Your result has **${ur.columns.length}** column(s), but **${rr.columns.length}** are required. Read again which columns are needed.` };
      const ok = rowsEqual(ur.values, rr.values, !!ch.orderMatters, false) || rowsEqual(ur.values, rr.values, !!ch.orderMatters, true);
      if (ok) return { passed: true, userResult: ur, message: `Correct! ${ur.values.length} row(s) — an exact match with the expected result.` };
      if (ur.values.length !== rr.values.length)
        return { passed: false, userResult: ur, message: `You got **${ur.values.length}** row(s), but **${rr.values.length}** were expected. Check your WHERE condition (spelling of values, operators, AND/OR).` };
      if (ch.orderMatters && rowsEqual(ur.values, rr.values, false, true))
        return { passed: false, userResult: ur, message: 'The rows are right, but the **order** is wrong. Check the ORDER BY (ASC vs DESC).' };
      return { passed: false, userResult: ur, message: 'The number of rows matches but the contents differ. Check that you used the right columns and the right condition.' };
    }

    // DML: compare the state of the database afterwards
    if (!/^\s*(insert|update|delete)/i.test(sql.replace(/^\s*(--[^\n]*\n\s*)*/g, '')))
      return { passed: false, message: 'For this challenge, you need to modify data using **INSERT**, **UPDATE**, or **DELETE**.' };
    const verify = ch.verify ?? '';
    const uv = runSql(userDb, verify);
    const rv = runSql(refDb, verify);
    const ok = uv.ok && rv.ok && rowsEqual(lastResult(uv.results).values, lastResult(rv.results).values, true, false);
    if (ok) return { passed: true, message: `Correct! ${u.changes} row(s) affected — the database matches exactly.`, userResult: lastResult(uv.results) };
    if (u.changes > r.changes)
      return { passed: false, userResult: lastResult(uv.results), message: `⚠️ Too many rows changed: **${u.changes}** row(s), but only **${r.changes}** should have. Your WHERE clause is missing or wrong — on a real database, this is dangerous!` };
    if (u.changes < r.changes)
      return { passed: false, userResult: lastResult(uv.results), message: `Only **${u.changes}** row(s) changed, but **${r.changes}** were expected. Check your WHERE condition and values.` };
    return { passed: false, userResult: lastResult(uv.results), message: 'The number of changed rows is right, but the result does not match. Check the values you entered (spelling, capitalization, and quotes).' };
  } finally {
    userDb.close();
    refDb.close();
  }
}
