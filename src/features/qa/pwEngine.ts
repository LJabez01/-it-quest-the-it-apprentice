// ============================================================
// Playwright-style test runner (browser-based)
// ------------------------------------------------------------
// Your test code REALLY runs: it is converted from TypeScript to JavaScript
// (sucrase) and executed in this browser tab, driving the real DOM of the
// ShopLite demo app inside an iframe.
// It implements a SUBSET of the @playwright/test API with the same names
// and the same behavior for the parts it supports: locators (getByRole, getByLabel,
// getByText, ...), strict mode, auto-waiting actions, web-first assertions with
// retries, test / describe / beforeEach hooks.
// It is NOT the real Playwright: real Playwright runs in Node.js and controls
// real Chromium, Firefox, and WebKit browsers.
// ============================================================
import type { BugId } from '../../types';
import { ORIGIN, type ShopApp } from './shopApp';

export interface PwHost {
  app: ShopApp;
  doc: Document;
  win: Window;
}

export interface PwTestResult {
  title: string;
  status: 'passed' | 'failed' | 'skipped';
  duration: number;
  error?: { message: string; line?: number };
  steps: string[];
  expects: number;
  warnings: string[];
}

export interface PwRunResult {
  loadError?: { message: string; line?: number };
  tests: PwTestResult[];
  logs: string[];
  duration: number;
  bugs: BugId[];
  expects: number;
}

export interface PwOptions {
  bugs: BugId[];
  slowMo?: number;
  expectTimeout?: number;
  actionTimeout?: number;
  testTimeout?: number;
  onTestStart?: (title: string) => void;
}

type TextMatcher = string | RegExp;
type Fn = (...args: any[]) => any; // eslint-disable-line @typescript-eslint/no-explicit-any

// ---------------- small utils ----------------
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const norm = (s: string | null | undefined) => (s ?? '').replace(/[\s\u00a0\u200b]+/g, ' ').trim();
const isRegExp = (x: unknown): x is RegExp => Object.prototype.toString.call(x) === '[object RegExp]';
const q = (v: unknown): string => (isRegExp(v) ? String(v) : typeof v === 'string' ? `'${v.replace(/'/g, "\\'")}'` : JSON.stringify(v));
const show = (v: unknown): string => (isRegExp(v) ? String(v) : typeof v === 'string' ? JSON.stringify(v) : Array.isArray(v) ? `[${v.map(show).join(', ')}]` : String(v));

/** Lines added by `new Function` before the body (Chrome/Edge/Firefox). */
const BODY_LINE_OFFSET = 2;
export function userLine(stack?: string): number | undefined {
  if (!stack) return undefined;
  for (const l of stack.split('\n')) {
    const m = l.match(/<anonymous>:(\d+):\d+\)?\s*$/) || l.match(/Function:(\d+):\d+\s*$/);
    if (m) {
      const n = Number(m[1]) - BODY_LINE_OFFSET;
      if (n >= 1) return n;
    }
  }
  return undefined;
}

class PwError extends Error {
  line?: number;
  constructor(message: string, line?: number) {
    super(message);
    this.name = 'Error';
    this.line = line;
  }
}

function matchText(actual: string, expected: TextMatcher, exact?: boolean): boolean {
  const a = norm(actual);
  if (isRegExp(expected)) {
    expected.lastIndex = 0;
    return expected.test(a);
  }
  const e = norm(expected);
  return exact ? a === e : a.toLowerCase().includes(e.toLowerCase());
}

// ---------------- DOM semantics (roles, names, visibility) ----------------
function view(el: Element): Window {
  return el.ownerDocument.defaultView as Window;
}
function styleOf(el: Element) {
  return view(el).getComputedStyle(el);
}
export function isVisible(el: Element): boolean {
  if (!el.isConnected) return false;
  const r = el.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return false;
  return styleOf(el).visibility !== 'hidden';
}
function isHiddenForAria(el: Element): boolean {
  if (el.closest('[aria-hidden="true"]')) return true;
  for (let e: Element | null = el; e && e.tagName !== 'BODY'; e = e.parentElement) {
    if ((e as HTMLElement).hidden) return true;
    if (styleOf(e).display === 'none') return true;
  }
  return styleOf(el).visibility === 'hidden';
}
function isDisabled(el: Element): boolean {
  try {
    if (el.matches(':disabled')) return true;
  } catch {
    /* not a form element */
  }
  return !!el.closest('[aria-disabled="true"]');
}

function implicitRole(el: Element): string | null {
  const tag = el.tagName.toLowerCase();
  switch (tag) {
    case 'a':
    case 'area':
      return el.hasAttribute('href') ? 'link' : null;
    case 'button':
      return 'button';
    case 'input': {
      const type = (el.getAttribute('type') || 'text').toLowerCase();
      if (type === 'hidden') return null;
      if (type === 'search') return 'searchbox';
      if (['button', 'image', 'reset', 'submit'].includes(type)) return 'button';
      if (type === 'checkbox') return 'checkbox';
      if (type === 'radio') return 'radio';
      if (type === 'number') return 'spinbutton';
      if (type === 'range') return 'slider';
      return 'textbox';
    }
    case 'textarea':
      return 'textbox';
    case 'select':
      return el.hasAttribute('multiple') || Number(el.getAttribute('size')) > 1 ? 'listbox' : 'combobox';
    case 'option':
      return 'option';
    case 'h1':
    case 'h2':
    case 'h3':
    case 'h4':
    case 'h5':
    case 'h6':
      return 'heading';
    case 'ul':
    case 'ol':
      return 'list';
    case 'li':
      return 'listitem';
    case 'table':
      return 'table';
    case 'thead':
    case 'tbody':
    case 'tfoot':
      return 'rowgroup';
    case 'tr':
      return 'row';
    case 'td':
      return 'cell';
    case 'th':
      return 'columnheader';
    case 'nav':
      return 'navigation';
    case 'main':
      return 'main';
    case 'header':
      return el.parentElement?.closest('article,aside,main,nav,section') ? null : 'banner';
    case 'footer':
      return el.parentElement?.closest('article,aside,main,nav,section') ? null : 'contentinfo';
    case 'form':
      return el.hasAttribute('aria-label') || el.hasAttribute('aria-labelledby') ? 'form' : null;
    case 'section':
      return el.hasAttribute('aria-label') || el.hasAttribute('aria-labelledby') ? 'region' : null;
    case 'img':
      return el.getAttribute('alt') === '' ? 'presentation' : 'img';
    case 'p':
      return 'paragraph';
    case 'dialog':
      return 'dialog';
    case 'article':
      return 'article';
    case 'aside':
      return 'complementary';
    case 'hr':
      return 'separator';
  }
  return null;
}
export function getRole(el: Element): string | null {
  const r = el.getAttribute('role');
  if (r && r.trim()) return r.trim().split(/\s+/)[0];
  return implicitRole(el);
}

const NAME_FROM_CONTENT = new Set(['button', 'link', 'heading', 'cell', 'columnheader', 'rowheader', 'row', 'option', 'tab', 'menuitem', 'checkbox', 'radio', 'switch', 'tooltip', 'treeitem', 'gridcell']);

function contentText(el: Element): string {
  let out = '';
  el.childNodes.forEach((n) => {
    if (n.nodeType === 3) out += n.textContent ?? '';
    else if (n.nodeType === 1) {
      const e = n as Element;
      if (isHiddenForAria(e)) return;
      const lab = e.getAttribute('aria-label');
      const inline = styleOf(e).display.startsWith('inline');
      const pad = inline ? '' : ' ';
      if (lab && lab.trim()) out += pad + lab + pad;
      else if (e.tagName === 'IMG') out += pad + (e.getAttribute('alt') ?? '') + pad;
      else if (e.tagName === 'INPUT' || e.tagName === 'TEXTAREA' || e.tagName === 'SELECT') out += pad;
      else out += pad + contentText(e) + pad;
    }
  });
  return out;
}

export function accessibleName(el: Element): string {
  const doc = el.ownerDocument;
  const by = el.getAttribute('aria-labelledby');
  if (by) {
    const t = by
      .split(/\s+/)
      .map((id) => doc.getElementById(id))
      .filter(Boolean)
      .map((e) => contentText(e as Element))
      .join(' ');
    if (norm(t)) return norm(t);
  }
  const al = el.getAttribute('aria-label');
  if (al && al.trim()) return norm(al);
  const tag = el.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
    const type = (el.getAttribute('type') || '').toLowerCase();
    if (tag === 'INPUT' && ['button', 'submit', 'reset'].includes(type)) {
      return norm((el as HTMLInputElement).value || (type === 'reset' ? 'Reset' : type === 'submit' ? 'Submit' : ''));
    }
    const labels = (el as HTMLInputElement).labels;
    if (labels && labels.length) {
      const t = Array.from(labels)
        .map((l) => contentText(l))
        .join(' ');
      if (norm(t)) return norm(t);
    }
    return norm(el.getAttribute('title') || el.getAttribute('placeholder') || '');
  }
  if (tag === 'IMG') return norm(el.getAttribute('alt') || el.getAttribute('title') || '');
  const role = getRole(el);
  if (role && NAME_FROM_CONTENT.has(role)) {
    const t = norm(contentText(el));
    if (t) return t;
  }
  return norm(el.getAttribute('title') || '');
}

function labelTextsFor(el: Element): string[] {
  const out: string[] = [];
  const al = el.getAttribute('aria-label');
  if (al) out.push(al);
  const by = el.getAttribute('aria-labelledby');
  if (by)
    by.split(/\s+/).forEach((id) => {
      const e = el.ownerDocument.getElementById(id);
      if (e) out.push(contentText(e));
    });
  const labels = (el as HTMLInputElement).labels;
  if (labels) Array.from(labels).forEach((l) => out.push(contentText(l)));
  return out.map(norm);
}

function ownText(el: Element): string {
  if (el.tagName === 'INPUT') {
    const t = (el.getAttribute('type') || '').toLowerCase();
    if (['button', 'submit', 'reset'].includes(t)) return (el as HTMLInputElement).value;
  }
  return el.textContent ?? '';
}

function describeEl(el: Element): string {
  const tag = el.tagName.toLowerCase();
  const attrs = ['id', 'type', 'name', 'aria-label', 'data-testid', 'placeholder']
    .filter((a) => el.hasAttribute(a))
    .map((a) => ` ${a}="${el.getAttribute(a)}"`)
    .join('');
  const text = norm(el.textContent).slice(0, 40);
  return `<${tag}${attrs}>${text}${text.length >= 40 ? '…' : ''}</${tag}>`;
}

// ---------------- runtime (per run) ----------------
interface TestCtx {
  steps: string[];
  expects: number;
  warnings: string[];
  pending: Set<{ settled: boolean }>;
  token: { aborted: boolean };
}

class Runtime {
  host: PwHost;
  opts: Required<Omit<PwOptions, 'onTestStart'>> & Pick<PwOptions, 'onTestStart'>;
  cur: TestCtx | null = null;
  logs: string[] = [];
  totalExpects = 0;
  constructor(host: PwHost, opts: PwOptions) {
    this.host = host;
    this.opts = {
      bugs: opts.bugs,
      slowMo: opts.slowMo ?? 0,
      expectTimeout: opts.expectTimeout ?? 2000,
      actionTimeout: opts.actionTimeout ?? 2000,
      testTimeout: opts.testTimeout ?? 15000,
      onTestStart: opts.onTestStart,
    };
  }
  doc() {
    return this.host.doc;
  }
  step(s: string) {
    this.cur?.steps.push(s);
  }
  warn(s: string) {
    if (this.cur && !this.cur.warnings.includes(s)) this.cur.warnings.push(s);
  }
  checkAbort(token: { aborted: boolean }) {
    if (token.aborted) throw new PwError('Test ended.');
  }
  /** Run an async API call: tracks un-awaited calls and maps failures to the user's line. */
  track<T>(site: string | undefined, fn: (token: { aborted: boolean }) => Promise<T>): Promise<T> {
    const ctx = this.cur;
    const token = ctx?.token ?? { aborted: false };
    const rec = { settled: false };
    ctx?.pending.add(rec);
    const p = (async () => {
      try {
        return await fn(token);
      } catch (e) {
        if (e instanceof PwError && e.line === undefined) e.line = userLine(site);
        throw e;
      } finally {
        rec.settled = true;
        ctx?.pending.delete(rec);
      }
    })();
    p.then(
      () => undefined,
      () => undefined,
    );
    return p;
  }
  async settle(el?: Element) {
    if (this.opts.slowMo && el) {
      const h = el as HTMLElement;
      const prev = h.style.outline;
      h.style.outline = '3px solid #f43f5e';
      await sleep(this.opts.slowMo);
      h.style.outline = prev;
    } else await sleep(0);
  }
}

// ---------------- Locator ----------------
type RoleOpts = { name?: TextMatcher; exact?: boolean; checked?: boolean; disabled?: boolean; level?: number; includeHidden?: boolean; pressed?: boolean; selected?: boolean; expanded?: boolean };
type FilterOpts = { hasText?: TextMatcher; hasNotText?: TextMatcher; has?: Locator; hasNot?: Locator; visible?: boolean };
type Step =
  | { kind: 'role'; role: string; opts: RoleOpts }
  | { kind: 'text' | 'label' | 'placeholder' | 'alt' | 'title'; text: TextMatcher; exact?: boolean }
  | { kind: 'testid'; id: TextMatcher }
  | { kind: 'css'; sel: string }
  | { kind: 'xpath'; sel: string }
  | { kind: 'nth'; n: number }
  | { kind: 'filter'; opts: FilterOpts };

function allIn(scope: Element): Element[] {
  return Array.from(scope.querySelectorAll('*')).filter((e) => !['SCRIPT', 'STYLE', 'HEAD', 'TITLE', 'META', 'LINK'].includes(e.tagName));
}

function docOrder(els: Element[]): Element[] {
  const uniq = Array.from(new Set(els));
  return uniq.sort((a, b) => (a === b ? 0 : a.compareDocumentPosition(b) & 4 ? -1 : 1));
}

function optsText(o: object): string {
  const parts = Object.entries(o)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => `${k}: ${v instanceof Locator ? v.toString() : q(v)}`);
  return parts.length ? `{ ${parts.join(', ')} }` : '';
}

function unsupported(what: string): never {
  throw new PwError(`${what} is not supported in this browser-based runner (it works in real Playwright). This runner supports a beginner subset of the API — see the Playwright cheat sheet in the Lesson Hub.`);
}

/** Wrap an object so that calling a missing API gives a friendly message instead of "is not a function". */
function friendly<T extends object>(obj: T, label: string): T {
  return new Proxy(obj, {
    get(target, prop, recv) {
      if (typeof prop === 'symbol' || prop in target) return Reflect.get(target, prop, recv);
      if (prop === 'then' || prop === 'toJSON' || prop.startsWith('_') || prop === 'constructor' || prop === '$$typeof') return undefined;
      return () => unsupported(`${label}.${prop}()`);
    },
  });
}

export class Locator {
  private rt: Runtime;
  private steps: Step[];
  private desc: string;
  constructor(rt: Runtime, steps: Step[], desc: string) {
    this.rt = rt;
    this.steps = steps;
    this.desc = desc;
  }
  toString() {
    return this.desc;
  }
  private chain(step: Step, d: string) {
    return friendly(new Locator(this.rt, [...this.steps, step], this.desc ? `${this.desc}.${d}` : d), 'locator');
  }

  // ----- resolution -----
  resolveFrom(roots: Element[]): Element[] {
    let set = roots;
    for (const s of this.steps) {
      if (s.kind === 'nth') {
        const el = s.n < 0 ? set[set.length + s.n] : set[s.n];
        set = el ? [el] : [];
        continue;
      }
      if (s.kind === 'filter') {
        const o = s.opts;
        set = set.filter((el) => {
          if (o.hasText !== undefined && !matchText(el.textContent ?? '', o.hasText, false)) return false;
          if (o.hasNotText !== undefined && matchText(el.textContent ?? '', o.hasNotText, false)) return false;
          if (o.has && o.has.resolveFrom([el]).length === 0) return false;
          if (o.hasNot && o.hasNot.resolveFrom([el]).length > 0) return false;
          if (o.visible !== undefined && isVisible(el) !== o.visible) return false;
          return true;
        });
        continue;
      }
      const next: Element[] = [];
      for (const scope of set) {
        if (s.kind === 'css') {
          let found: Element[];
          try {
            found = Array.from(scope.querySelectorAll(s.sel));
          } catch {
            throw new PwError(`Invalid CSS selector: "${s.sel}"`);
          }
          next.push(...found);
          continue;
        }
        if (s.kind === 'xpath') {
          const doc = scope.ownerDocument;
          let snap: XPathResult;
          try {
            snap = doc.evaluate(s.sel, scope, null, 7 /* ORDERED_NODE_SNAPSHOT_TYPE */, null);
          } catch {
            throw new PwError(`Invalid XPath: "${s.sel}"`);
          }
          for (let i = 0; i < snap.snapshotLength; i++) {
            const n = snap.snapshotItem(i);
            if (n && n.nodeType === 1) next.push(n as Element);
          }
          continue;
        }
        const cands = allIn(scope);
        if (s.kind === 'role') {
          const o = s.opts;
          for (const el of cands) {
            if (getRole(el) !== s.role) continue;
            if (!o.includeHidden && isHiddenForAria(el)) continue;
            if (o.name !== undefined && !matchText(accessibleName(el), o.name, o.exact)) continue;
            if (o.checked !== undefined && !!(el as HTMLInputElement).checked !== o.checked) continue;
            if (o.disabled !== undefined && isDisabled(el) !== o.disabled) continue;
            if (o.level !== undefined && Number(el.tagName.slice(1)) !== o.level && Number(el.getAttribute('aria-level')) !== o.level) continue;
            next.push(el);
          }
        } else if (s.kind === 'text') {
          const matches = cands.filter((el) => matchText(ownText(el), s.text, s.exact));
          // keep the innermost elements that contain the text
          next.push(...matches.filter((el) => !matches.some((m) => m !== el && el.contains(m))));
        } else if (s.kind === 'label') {
          for (const el of cands) if (labelTextsFor(el).some((t) => matchText(t, s.text, s.exact))) next.push(el);
        } else if (s.kind === 'placeholder') {
          for (const el of cands) if (el.hasAttribute('placeholder') && matchText(el.getAttribute('placeholder') ?? '', s.text, s.exact)) next.push(el);
        } else if (s.kind === 'alt') {
          for (const el of cands) if (el.hasAttribute('alt') && matchText(el.getAttribute('alt') ?? '', s.text, s.exact)) next.push(el);
        } else if (s.kind === 'title') {
          for (const el of cands) if (el.hasAttribute('title') && matchText(el.getAttribute('title') ?? '', s.text, s.exact)) next.push(el);
        } else if (s.kind === 'testid') {
          for (const el of cands) {
            const v = el.getAttribute('data-testid');
            if (v === null) continue;
            if (isRegExp(s.id) ? s.id.test(v) : v === s.id) next.push(el);
          }
        }
      }
      set = docOrder(next);
    }
    return set;
  }
  private resolve(): Element[] {
    const doc = this.rt.doc();
    return this.resolveFrom([doc.body ?? doc.documentElement]);
  }
  private strictError(els: Element[]): PwError {
    const list = els
      .slice(0, 6)
      .map((e, i) => `    ${i + 1}) ${describeEl(e)}`)
      .join('\n');
    return new PwError(
      `strict mode violation: ${this.desc} resolved to ${els.length} elements:\n${list}${els.length > 6 ? '\n    ...' : ''}\n\nAn action needs exactly ONE element. Make the locator more specific — e.g. .filter({ hasText: '...' }), a more exact name, or .first() if any of them is fine.`,
    );
  }
  /** Strict single element right now (or null). */
  one(): Element | null {
    const els = this.resolve();
    if (els.length > 1) throw this.strictError(els);
    return els[0] ?? null;
  }
  all_(): Element[] {
    return this.resolve();
  }

  private async waitEl(api: string, token: { aborted: boolean }, checks: ('visible' | 'enabled' | 'editable')[], timeout?: number): Promise<Element> {
    const t = timeout ?? this.rt.opts.actionTimeout;
    const start = performance.now();
    const log = [`  - waiting for ${this.desc}`];
    let last = '';
    for (;;) {
      this.rt.checkAbort(token);
      const els = this.resolve();
      if (els.length > 1) throw this.strictError(els);
      let reason = '';
      if (els.length === 1) {
        const el = els[0];
        if (checks.includes('visible') && !isVisible(el)) reason = 'element is not visible';
        else if (checks.includes('enabled') && isDisabled(el)) reason = 'element is not enabled';
        else if (checks.includes('editable') && (el as HTMLInputElement).readOnly) reason = 'element is not editable';
        else return el;
        if (reason !== last) {
          log.push(`  - locator resolved to ${describeEl(el)}`, `  - ${reason} — waiting...`);
          last = reason;
        }
      }
      if (performance.now() - start > t) {
        throw new PwError(`${api}: Timeout ${t}ms exceeded.\nCall log:\n${log.join('\n')}${els.length === 0 ? '\n  - no element matches this locator yet' : ''}`);
      }
      await sleep(40);
    }
  }

  private fire(el: Element, type: string) {
    const W = view(el) as unknown as { Event: typeof Event };
    el.dispatchEvent(new W.Event(type, { bubbles: true }));
  }
  private key(el: Element, type: 'keydown' | 'keyup', key: string) {
    const W = view(el) as unknown as { KeyboardEvent: typeof KeyboardEvent };
    el.dispatchEvent(new W.KeyboardEvent(type, { key, bubbles: true, cancelable: true }));
  }

  // ----- locator builders -----
  getByRole(role: string, opts: RoleOpts = {}) {
    return this.chain({ kind: 'role', role, opts }, `getByRole(${q(role)}${optsText(opts) ? ', ' + optsText(opts) : ''})`);
  }
  getByText(text: TextMatcher, opts: { exact?: boolean } = {}) {
    return this.chain({ kind: 'text', text, exact: opts.exact }, `getByText(${q(text)}${opts.exact ? ', { exact: true }' : ''})`);
  }
  getByLabel(text: TextMatcher, opts: { exact?: boolean } = {}) {
    return this.chain({ kind: 'label', text, exact: opts.exact }, `getByLabel(${q(text)}${opts.exact ? ', { exact: true }' : ''})`);
  }
  getByPlaceholder(text: TextMatcher, opts: { exact?: boolean } = {}) {
    return this.chain({ kind: 'placeholder', text, exact: opts.exact }, `getByPlaceholder(${q(text)})`);
  }
  getByAltText(text: TextMatcher, opts: { exact?: boolean } = {}) {
    return this.chain({ kind: 'alt', text, exact: opts.exact }, `getByAltText(${q(text)})`);
  }
  getByTitle(text: TextMatcher, opts: { exact?: boolean } = {}) {
    return this.chain({ kind: 'title', text, exact: opts.exact }, `getByTitle(${q(text)})`);
  }
  getByTestId(id: TextMatcher) {
    return this.chain({ kind: 'testid', id }, `getByTestId(${q(id)})`);
  }
  locator(sel: string | Locator, opts?: FilterOpts): Locator {
    if (sel instanceof Locator) {
      const merged = friendly(new Locator(this.rt, [...this.steps, ...sel.steps], `${this.desc ? this.desc + '.' : ''}locator(${sel.desc})`), 'locator');
      return opts ? merged.filter(opts) : merged;
    }
    let step: Step;
    const s = sel.trim();
    if (s.startsWith('xpath=') || s.startsWith('//') || s.startsWith('(//')) step = { kind: 'xpath', sel: s.replace(/^xpath=/, '') };
    else if (s.startsWith('text=')) step = { kind: 'text', text: s.slice(5).replace(/^["']|["']$/g, ''), exact: /^text=["']/.test(s) };
    else if (s.startsWith('data-testid=')) step = { kind: 'testid', id: s.slice(12).replace(/^["']|["']$/g, '') };
    else step = { kind: 'css', sel: s.replace(/^css=/, '') };
    const l = this.chain(step, `locator(${q(sel)})`);
    return opts ? l.filter(opts) : l;
  }
  filter(opts: FilterOpts) {
    return this.chain({ kind: 'filter', opts }, `filter(${optsText(opts)})`);
  }
  first() {
    return this.chain({ kind: 'nth', n: 0 }, 'first()');
  }
  last() {
    return this.chain({ kind: 'nth', n: -1 }, 'last()');
  }
  nth(n: number) {
    return this.chain({ kind: 'nth', n }, `nth(${n})`);
  }

  // ----- actions (auto-waiting) -----
  click(_opts?: object) {
    const site = new Error().stack;
    return this.rt.track(site, async (tk) => {
      const el = await this.waitEl('locator.click', tk, ['visible', 'enabled']);
      this.rt.step(`click ${this.desc}`);
      await this.rt.settle(el);
      (el as HTMLElement).focus?.();
      (el as HTMLElement).click();
      await sleep(0);
    });
  }
  dblclick(_opts?: object) {
    const site = new Error().stack;
    return this.rt.track(site, async (tk) => {
      const el = await this.waitEl('locator.dblclick', tk, ['visible', 'enabled']);
      this.rt.step(`dblclick ${this.desc}`);
      await this.rt.settle(el);
      (el as HTMLElement).click();
      (el as HTMLElement).click();
      this.fire(el, 'dblclick');
      await sleep(0);
    });
  }
  fill(value: string, _opts?: object) {
    const site = new Error().stack;
    return this.rt.track(site, async (tk) => {
      if (typeof value !== 'string') throw new PwError(`locator.fill: value must be a string, got ${typeof value}. Tip: use String(x) or a template string.`);
      const el = await this.waitEl('locator.fill', tk, ['visible', 'enabled', 'editable']);
      const tag = el.tagName;
      const type = (el.getAttribute('type') || 'text').toLowerCase();
      const editable = (el as HTMLElement).isContentEditable;
      if (!(tag === 'TEXTAREA' || editable || (tag === 'INPUT' && !['checkbox', 'radio', 'file', 'button', 'submit', 'reset', 'image', 'range', 'color'].includes(type)))) {
        if (tag === 'INPUT') throw new PwError(`locator.fill: Error: Input of type "${type}" cannot be filled`);
        throw new PwError(`locator.fill: Error: Element is not an <input>, <textarea> or [contenteditable] element\n  ${this.desc} resolved to ${describeEl(el)}`);
      }
      if (tag === 'INPUT' && type === 'number' && value.trim() !== '' && Number.isNaN(Number(value))) throw new PwError('locator.fill: Error: Cannot type text into input[type=number]');
      this.rt.step(`fill ${this.desc} with ${JSON.stringify(value)}`);
      await this.rt.settle(el);
      (el as HTMLElement).focus?.();
      if (editable) el.textContent = value;
      else (el as HTMLInputElement).value = value;
      this.fire(el, 'input');
      this.fire(el, 'change');
      await sleep(0);
    });
  }
  clear(_opts?: object) {
    return this.fill('');
  }
  pressSequentially(text: string, _opts?: object) {
    const site = new Error().stack;
    return this.rt.track(site, async (tk) => {
      const el = (await this.waitEl('locator.pressSequentially', tk, ['visible', 'enabled', 'editable'])) as HTMLInputElement;
      this.rt.step(`type ${JSON.stringify(text)} into ${this.desc}`);
      el.focus?.();
      for (const ch of String(text)) {
        el.value += ch;
        this.fire(el, 'input');
      }
      this.fire(el, 'change');
      await this.rt.settle(el);
    });
  }
  press(key: string, _opts?: object) {
    const site = new Error().stack;
    return this.rt.track(site, async (tk) => {
      const el = await this.waitEl('locator.press', tk, ['visible']);
      this.rt.step(`press "${key}" on ${this.desc}`);
      await this.rt.settle(el);
      (el as HTMLElement).focus?.();
      this.key(el, 'keydown', key);
      if (key === 'Enter' && el.tagName === 'INPUT') {
        const form = (el as HTMLInputElement).form;
        form?.requestSubmit();
      } else if (key === 'Enter' && el.tagName === 'BUTTON') (el as HTMLElement).click();
      this.key(el, 'keyup', key);
      await sleep(0);
    });
  }
  private setCheckedImpl(api: string, want: boolean, site?: string) {
    return this.rt.track(site, async (tk) => {
      const el = (await this.waitEl(api, tk, ['visible', 'enabled'])) as HTMLInputElement;
      const isBox = el.tagName === 'INPUT' && ['checkbox', 'radio'].includes((el.type || '').toLowerCase());
      if (!isBox && !['checkbox', 'radio', 'switch'].includes(getRole(el) ?? '')) throw new PwError(`${api}: Error: Not a checkbox or radio button\n  ${this.desc} resolved to ${describeEl(el)}`);
      const state = () => (isBox ? el.checked : el.getAttribute('aria-checked') === 'true');
      if (state() === want) return;
      this.rt.step(`${want ? 'check' : 'uncheck'} ${this.desc}`);
      await this.rt.settle(el);
      el.click();
      await sleep(0);
      if (state() !== want) throw new PwError(`${api}: Error: Clicking the checkbox did not change its state`);
    });
  }
  check(_opts?: object) {
    return this.setCheckedImpl('locator.check', true, new Error().stack);
  }
  uncheck(_opts?: object) {
    return this.setCheckedImpl('locator.uncheck', false, new Error().stack);
  }
  setChecked(checked: boolean, _opts?: object) {
    return this.setCheckedImpl('locator.setChecked', !!checked, new Error().stack);
  }
  selectOption(values: string | string[] | { value?: string; label?: string; index?: number } | { value?: string; label?: string; index?: number }[], _opts?: object) {
    const site = new Error().stack;
    return this.rt.track(site, async (tk) => {
      const el = (await this.waitEl('locator.selectOption', tk, ['visible', 'enabled'])) as HTMLSelectElement;
      if (el.tagName !== 'SELECT') throw new PwError(`locator.selectOption: Error: Element is not a <select> element\n  ${this.desc} resolved to ${describeEl(el)}`);
      const wanted = (Array.isArray(values) ? values : [values]) as (string | { value?: string; label?: string; index?: number })[];
      const opts = Array.from(el.options);
      const picked = wanted.map((w) =>
        typeof w === 'string'
          ? opts.find((o) => o.value === w || norm(o.text) === norm(w))
          : opts.find((o, i) => (w.value !== undefined && o.value === w.value) || (w.label !== undefined && norm(o.text) === norm(w.label)) || (w.index !== undefined && i === w.index)),
      );
      if (picked.some((p) => !p)) {
        throw new PwError(`locator.selectOption: Error: did not find some options: ${show(wanted.map((w) => (typeof w === 'string' ? w : w.label ?? w.value ?? w.index)))}\n  Available options: ${opts.map((o) => `"${norm(o.text)}" (value "${o.value}")`).join(', ')}`);
      }
      this.rt.step(`select ${picked.map((p) => `"${norm(p!.text)}"`).join(', ')} in ${this.desc}`);
      await this.rt.settle(el);
      el.value = picked[0]!.value;
      this.fire(el, 'input');
      this.fire(el, 'change');
      await sleep(0);
      return picked.map((p) => p!.value);
    });
  }
  hover(_opts?: object) {
    const site = new Error().stack;
    return this.rt.track(site, async (tk) => {
      const el = await this.waitEl('locator.hover', tk, ['visible']);
      this.rt.step(`hover ${this.desc}`);
      await this.rt.settle(el);
      this.fire(el, 'mouseover');
      this.fire(el, 'mouseenter');
    });
  }
  focus() {
    const site = new Error().stack;
    return this.rt.track(site, async (tk) => {
      const el = await this.waitEl('locator.focus', tk, []);
      (el as HTMLElement).focus?.();
    });
  }
  blur() {
    const site = new Error().stack;
    return this.rt.track(site, async (tk) => {
      const el = await this.waitEl('locator.blur', tk, []);
      (el as HTMLElement).blur?.();
    });
  }
  scrollIntoViewIfNeeded() {
    return Promise.resolve();
  }
  waitFor(opts: { state?: 'visible' | 'hidden' | 'attached' | 'detached'; timeout?: number } = {}) {
    const site = new Error().stack;
    const state = opts.state ?? 'visible';
    return this.rt.track(site, async (tk) => {
      const t = opts.timeout ?? this.rt.opts.actionTimeout;
      const start = performance.now();
      for (;;) {
        this.rt.checkAbort(tk);
        const els = this.resolve();
        if (els.length > 1 && (state === 'visible' || state === 'attached')) throw this.strictError(els);
        const el = els[0];
        const ok = state === 'attached' ? !!el : state === 'detached' ? !el : state === 'visible' ? !!el && isVisible(el) : !el || !isVisible(el);
        if (ok) return;
        if (performance.now() - start > t) throw new PwError(`locator.waitFor: Timeout ${t}ms exceeded.\nCall log:\n  - waiting for ${this.desc} to be ${state}`);
        await sleep(40);
      }
    });
  }

  // ----- queries -----
  private query<T>(api: string, read: (el: Element) => T) {
    const site = new Error().stack;
    return this.rt.track(site, async (tk) => read(await this.waitEl(api, tk, [])));
  }
  textContent() {
    return this.query('locator.textContent', (el) => el.textContent);
  }
  innerText() {
    return this.query('locator.innerText', (el) => (el as HTMLElement).innerText ?? el.textContent ?? '');
  }
  innerHTML() {
    return this.query('locator.innerHTML', (el) => el.innerHTML);
  }
  inputValue() {
    return this.query('locator.inputValue', (el) => {
      if (!['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)) throw new PwError('locator.inputValue: Error: Node is not an <input>, <textarea> or <select> element');
      return (el as HTMLInputElement).value;
    });
  }
  getAttribute(name: string) {
    return this.query('locator.getAttribute', (el) => el.getAttribute(name));
  }
  private now<T>(read: () => T) {
    const site = new Error().stack;
    return this.rt.track(site, async () => read());
  }
  isVisible() {
    return this.now(() => {
      const el = this.one();
      return !!el && isVisible(el);
    });
  }
  isHidden() {
    return this.now(() => {
      const el = this.one();
      return !el || !isVisible(el);
    });
  }
  isEnabled() {
    return this.query('locator.isEnabled', (el) => !isDisabled(el));
  }
  isDisabled() {
    return this.query('locator.isDisabled', (el) => isDisabled(el));
  }
  isChecked() {
    return this.query('locator.isChecked', (el) => !!(el as HTMLInputElement).checked || el.getAttribute('aria-checked') === 'true');
  }
  isEditable() {
    return this.query('locator.isEditable', (el) => !isDisabled(el) && !(el as HTMLInputElement).readOnly);
  }
  count() {
    return this.now(() => this.resolve().length);
  }
  all() {
    return this.now(() => this.resolve().map((_, i) => this.nth(i)));
  }
  allTextContents() {
    return this.now(() => this.resolve().map((e) => e.textContent ?? ''));
  }
  allInnerTexts() {
    return this.now(() => this.resolve().map((e) => (e as HTMLElement).innerText ?? ''));
  }
  screenshot() {
    this.rt.warn('Screenshots are not captured in this browser-based runner (real Playwright saves a PNG).');
    return Promise.resolve(new Uint8Array());
  }
}

// ---------------- Page ----------------
class Page {
  private rt: Runtime;
  private root: Locator;
  keyboard: { press: (key: string) => Promise<void>; type: (text: string) => Promise<void>; insertText: (text: string) => Promise<void> };
  mouse: object;
  constructor(rt: Runtime) {
    this.rt = rt;
    this.root = new Locator(rt, [], '');
    const active = () => (rt.doc().activeElement ?? rt.doc().body) as HTMLElement;
    const typeText = async (text: string) => {
      const el = active() as HTMLInputElement;
      if (!('value' in el)) return;
      for (const ch of String(text)) {
        el.value += ch;
        el.dispatchEvent(new (view(el) as unknown as { Event: typeof Event }).Event('input', { bubbles: true }));
      }
    };
    this.keyboard = {
      press: (key: string) => {
        const site = new Error().stack;
        return rt.track(site, async () => {
          const el = active();
          rt.step(`keyboard.press "${key}"`);
          const W = view(el) as unknown as { KeyboardEvent: typeof KeyboardEvent };
          el.dispatchEvent(new W.KeyboardEvent('keydown', { key, bubbles: true }));
          if (key === 'Enter' && el.tagName === 'INPUT') (el as HTMLInputElement).form?.requestSubmit();
          el.dispatchEvent(new W.KeyboardEvent('keyup', { key, bubbles: true }));
          await sleep(0);
        });
      },
      type: (text: string) => rt.track(new Error().stack, () => typeText(text)),
      insertText: (text: string) => rt.track(new Error().stack, () => typeText(text)),
    };
    this.mouse = friendly({}, 'page.mouse');
  }
  goto(url: string, _opts?: object) {
    const site = new Error().stack;
    return this.rt.track(site, async () => {
      if (typeof url !== 'string') throw new PwError('page.goto: url must be a string');
      let full = url.trim();
      if (/^https?:\/\//i.test(full)) {
        if (!full.startsWith(ORIGIN)) throw new PwError(`page.goto: net::ERR_NAME_NOT_RESOLVED at ${full}\n  This runner can only open the ShopLite demo app (${ORIGIN}). Use a path like '/login'.`);
      } else full = ORIGIN + (full.startsWith('/') ? full : '/' + full);
      this.rt.step(`navigate to "${full}"`);
      this.rt.host.app.goto(full);
      await this.rt.settle();
      return { ok: () => true, status: () => 200, url: () => this.rt.host.app.url() };
    });
  }
  url() {
    return this.rt.host.app.url();
  }
  title() {
    return Promise.resolve(this.rt.doc().title);
  }
  content() {
    return Promise.resolve(this.rt.doc().documentElement.outerHTML);
  }
  reload(_opts?: object) {
    const site = new Error().stack;
    return this.rt.track(site, async () => {
      this.rt.step('reload');
      this.rt.host.app.reload();
      await sleep(0);
      return null;
    });
  }
  goBack(_opts?: object) {
    const site = new Error().stack;
    return this.rt.track(site, async () => {
      this.rt.step('go back');
      this.rt.host.app.back();
      await sleep(0);
      return null;
    });
  }
  waitForTimeout(ms: number) {
    this.rt.warn(`page.waitForTimeout(${ms}) makes tests slow and flaky. Prefer web-first assertions like await expect(locator).toBeVisible() — they wait automatically.`);
    const site = new Error().stack;
    return this.rt.track(site, async (tk) => {
      const end = performance.now() + Math.min(ms, 5000);
      while (performance.now() < end) {
        this.rt.checkAbort(tk);
        await sleep(25);
      }
    });
  }
  waitForLoadState(_state?: string) {
    return Promise.resolve();
  }
  waitForURL(url: TextMatcher, opts: { timeout?: number } = {}) {
    const site = new Error().stack;
    return this.rt.track(site, async (tk) => {
      const t = opts.timeout ?? this.rt.opts.actionTimeout;
      const start = performance.now();
      for (;;) {
        this.rt.checkAbort(tk);
        if (urlMatches(this.url(), url)) return;
        if (performance.now() - start > t) throw new PwError(`page.waitForURL: Timeout ${t}ms exceeded.\n  waiting for navigation to ${show(url)}\n  current URL: "${this.url()}"`);
        await sleep(40);
      }
    });
  }
  // locator builders delegate to a root locator
  getByRole(role: string, opts?: RoleOpts) {
    return this.root.getByRole(role, opts);
  }
  getByText(t: TextMatcher, o?: { exact?: boolean }) {
    return this.root.getByText(t, o);
  }
  getByLabel(t: TextMatcher, o?: { exact?: boolean }) {
    return this.root.getByLabel(t, o);
  }
  getByPlaceholder(t: TextMatcher, o?: { exact?: boolean }) {
    return this.root.getByPlaceholder(t, o);
  }
  getByAltText(t: TextMatcher, o?: { exact?: boolean }) {
    return this.root.getByAltText(t, o);
  }
  getByTitle(t: TextMatcher, o?: { exact?: boolean }) {
    return this.root.getByTitle(t, o);
  }
  getByTestId(id: TextMatcher) {
    return this.root.getByTestId(id);
  }
  locator(sel: string, opts?: FilterOpts) {
    return this.root.locator(sel, opts);
  }
  // old-style shortcuts (still in many tutorials)
  click(sel: string) {
    return this.root.locator(sel).click();
  }
  fill(sel: string, v: string) {
    return this.root.locator(sel).fill(v);
  }
  check(sel: string) {
    return this.root.locator(sel).check();
  }
  selectOption(sel: string, v: string | string[]) {
    return this.root.locator(sel).selectOption(v);
  }
  press(sel: string, key: string) {
    return this.root.locator(sel).press(key);
  }
  textContent(sel: string) {
    return this.root.locator(sel).textContent();
  }
  isVisible(sel: string) {
    return this.root.locator(sel).isVisible();
  }
  screenshot(_opts?: object) {
    this.rt.warn('Screenshots are not captured in this browser-based runner (real Playwright saves a PNG).');
    return Promise.resolve(new Uint8Array());
  }
  pause() {
    this.rt.warn('page.pause() opens the Playwright Inspector in real Playwright. Here it does nothing.');
    return Promise.resolve();
  }
  setViewportSize(_s: object) {
    return Promise.resolve();
  }
  close() {
    return Promise.resolve();
  }
}

function urlMatches(actual: string, expected: TextMatcher): boolean {
  if (isRegExp(expected)) {
    expected.lastIndex = 0;
    return expected.test(actual);
  }
  if (typeof expected === 'function') return !!(expected as unknown as (u: URL) => boolean)(new URL(actual));
  const e = /^https?:\/\//.test(expected) ? expected : ORIGIN + (expected.startsWith('/') ? expected : '/' + expected);
  return actual === e;
}

// ---------------- expect ----------------
const VALUE_MATCHERS = ['toBe', 'toEqual', 'toStrictEqual', 'toBeTruthy', 'toBeFalsy', 'toBeNull', 'toBeUndefined', 'toBeDefined', 'toContain', 'toHaveLength', 'toBeGreaterThan', 'toBeGreaterThanOrEqual', 'toBeLessThan', 'toBeLessThanOrEqual', 'toMatch', 'toBeNaN', 'toHaveProperty', 'toBeInstanceOf', 'toThrow', 'toBeCloseTo'];

function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a as object);
  const kb = Object.keys(b as object);
  if (ka.length !== kb.length) return false;
  return ka.every((k) => deepEqual((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]));
}

function valueMatchers(rt: Runtime, actual: unknown, not: boolean, site?: string): Record<string, Fn> {
  const check = (name: string, pass: boolean, expectedText: string, args = 'expected') => {
    if (rt.cur) rt.cur.expects++;
    rt.totalExpects++;
    if (pass !== not) return;
    const recv = typeof actual === 'object' && actual && !Array.isArray(actual) ? '[object]' : show(actual);
    throw new PwError(`expect(received).${not ? 'not.' : ''}${name}(${args})\n\nExpected: ${not ? 'not ' : ''}${expectedText}\nReceived: ${recv}`, userLine(site));
  };
  const n = (x: unknown) => typeof x === 'number' && !Number.isNaN(x);
  const m: Record<string, Fn> = {
    toBe: (e: unknown) => check('toBe', Object.is(actual, e), show(e)),
    toEqual: (e: unknown) => check('toEqual', deepEqual(actual, e), JSON.stringify(e)),
    toStrictEqual: (e: unknown) => check('toStrictEqual', deepEqual(actual, e), JSON.stringify(e)),
    toBeTruthy: () => check('toBeTruthy', !!actual, 'truthy', ''),
    toBeFalsy: () => check('toBeFalsy', !actual, 'falsy', ''),
    toBeNull: () => check('toBeNull', actual === null, 'null', ''),
    toBeUndefined: () => check('toBeUndefined', actual === undefined, 'undefined', ''),
    toBeDefined: () => check('toBeDefined', actual !== undefined, 'defined', ''),
    toBeNaN: () => check('toBeNaN', Number.isNaN(actual), 'NaN', ''),
    toContain: (e: unknown) => check('toContain', typeof actual === 'string' ? actual.includes(String(e)) : Array.isArray(actual) ? actual.includes(e) : false, `to contain ${show(e)}`),
    toHaveLength: (e: number) => check('toHaveLength', (actual as { length?: number })?.length === e, `length ${e}`),
    toBeGreaterThan: (e: number) => check('toBeGreaterThan', n(actual) && (actual as number) > e, `> ${e}`),
    toBeGreaterThanOrEqual: (e: number) => check('toBeGreaterThanOrEqual', n(actual) && (actual as number) >= e, `>= ${e}`),
    toBeLessThan: (e: number) => check('toBeLessThan', n(actual) && (actual as number) < e, `< ${e}`),
    toBeLessThanOrEqual: (e: number) => check('toBeLessThanOrEqual', n(actual) && (actual as number) <= e, `<= ${e}`),
    toBeCloseTo: (e: number, digits = 2) => check('toBeCloseTo', n(actual) && Math.abs((actual as number) - e) < Math.pow(10, -digits) / 2, `≈ ${e}`),
    toMatch: (e: TextMatcher) => check('toMatch', typeof actual === 'string' && (isRegExp(e) ? e.test(actual) : actual.includes(e)), show(e)),
    toHaveProperty: (k: string) => check('toHaveProperty', !!actual && typeof actual === 'object' && k in (actual as object), `property ${show(k)}`),
    toBeInstanceOf: (c: Fn) => check('toBeInstanceOf', actual instanceof c, c?.name ?? 'class'),
    toThrow: () => {
      let threw = false;
      try {
        (actual as Fn)();
      } catch {
        threw = true;
      }
      check('toThrow', threw, 'to throw', '');
    },
  };
  return m;
}

interface Snapshot {
  pass: boolean;
  received: string;
}

function locatorMatchers(rt: Runtime, loc: Locator, not: boolean, timeoutDefault: number): Record<string, Fn> {
  const assert = (name: string, argText: string, expectedText: string, opts: { timeout?: number } | undefined, snap: () => Snapshot) => {
    const site = new Error().stack;
    if (rt.cur) rt.cur.expects++;
    rt.totalExpects++;
    return rt.track(site, async (tk) => {
      const t = Math.min(opts?.timeout ?? timeoutDefault, 10000);
      const start = performance.now();
      let last: Snapshot = { pass: false, received: '' };
      for (;;) {
        rt.checkAbort(tk);
        last = snap();
        if (last.pass !== not) {
          rt.step(`expect(${loc}).${not ? 'not.' : ''}${name}(${argText}) ✓`);
          return;
        }
        if (performance.now() - start > t) break;
        await sleep(40);
      }
      throw new PwError(
        `expect(locator).${not ? 'not.' : ''}${name}(${argText ? 'expected' : ''}) failed\n\nLocator:  ${loc}\nExpected: ${not ? 'not ' : ''}${expectedText}\nReceived: ${last.received}\nTimeout:  ${t}ms\n\nCall log:\n  - Expect "${not ? 'not ' : ''}${name}" with timeout ${t}ms\n  - waiting for ${loc}`,
      );
    });
  };
  const notFound = '<element(s) not found>';
  const single = (read: (el: Element) => Snapshot): Snapshot => {
    const els = loc.all_();
    if (els.length > 1) throw new PwError(`strict mode violation: ${loc} resolved to ${els.length} elements.\nAn assertion on one element needs a locator that matches exactly one. Use .filter(), .first(), or a more specific locator — or toHaveCount() to check how many there are.`);
    if (!els.length) return { pass: false, received: notFound };
    return read(els[0]);
  };
  const textOf = (el: Element, useInner?: boolean) => norm(useInner ? (el as HTMLElement).innerText : el.textContent);
  const cmpText = (actual: string, e: TextMatcher, contains: boolean, ignoreCase?: boolean) => {
    if (isRegExp(e)) {
      e.lastIndex = 0;
      return e.test(actual);
    }
    let a = actual;
    let x = norm(e);
    if (ignoreCase) {
      a = a.toLowerCase();
      x = x.toLowerCase();
    }
    return contains ? a.includes(x) : a === x;
  };
  const textMatcher = (name: string, contains: boolean) => (expected: TextMatcher | TextMatcher[], opts?: { timeout?: number; ignoreCase?: boolean; useInnerText?: boolean }) => {
    if (Array.isArray(expected)) {
      return assert(name, show(expected), show(expected), opts, () => {
        const texts = loc.all_().map((el) => textOf(el, opts?.useInnerText));
        const pass = contains ? expected.every((e, i) => texts.slice(i).some((t) => cmpText(t, e, true, opts?.ignoreCase))) : texts.length === expected.length && texts.every((t, i) => cmpText(t, expected[i], false, opts?.ignoreCase));
        return { pass, received: show(texts) };
      });
    }
    return assert(name, show(expected), show(expected), opts, () =>
      single((el) => {
        const t = textOf(el, opts?.useInnerText);
        return { pass: cmpText(t, expected, contains, opts?.ignoreCase), received: JSON.stringify(t) };
      }),
    );
  };
  const m: Record<string, Fn> = {
    toBeVisible: (opts?: { timeout?: number; visible?: boolean }) =>
      assert('toBeVisible', '', 'visible', opts, () => {
        const want = opts?.visible ?? true;
        const els = loc.all_();
        if (els.length > 1) return single(() => ({ pass: false, received: '' }));
        const vis = !!els[0] && isVisible(els[0]);
        return { pass: vis === want, received: els[0] ? (vis ? 'visible' : 'hidden') : notFound };
      }),
    toBeHidden: (opts?: { timeout?: number }) =>
      assert('toBeHidden', '', 'hidden', opts, () => {
        const els = loc.all_();
        if (els.length > 1) return single(() => ({ pass: false, received: '' }));
        const vis = !!els[0] && isVisible(els[0]);
        return { pass: !vis, received: els[0] ? (vis ? 'visible' : 'hidden') : notFound };
      }),
    toBeAttached: (opts?: { timeout?: number }) => assert('toBeAttached', '', 'attached', opts, () => single(() => ({ pass: true, received: 'attached' }))),
    toBeEnabled: (opts?: { timeout?: number }) => assert('toBeEnabled', '', 'enabled', opts, () => single((el) => ({ pass: !isDisabled(el), received: isDisabled(el) ? 'disabled' : 'enabled' }))),
    toBeDisabled: (opts?: { timeout?: number }) => assert('toBeDisabled', '', 'disabled', opts, () => single((el) => ({ pass: isDisabled(el), received: isDisabled(el) ? 'disabled' : 'enabled' }))),
    toBeEditable: (opts?: { timeout?: number }) =>
      assert('toBeEditable', '', 'editable', opts, () => single((el) => {
        const ok = !isDisabled(el) && !(el as HTMLInputElement).readOnly;
        return { pass: ok, received: ok ? 'editable' : 'not editable' };
      })),
    toBeChecked: (opts?: { timeout?: number; checked?: boolean }) =>
      assert('toBeChecked', '', opts?.checked === false ? 'unchecked' : 'checked', opts, () => single((el) => {
        const c = !!(el as HTMLInputElement).checked || el.getAttribute('aria-checked') === 'true';
        return { pass: c === (opts?.checked ?? true), received: c ? 'checked' : 'unchecked' };
      })),
    toBeFocused: (opts?: { timeout?: number }) =>
      assert('toBeFocused', '', 'focused', opts, () => single((el) => {
        const f = el.ownerDocument.activeElement === el;
        return { pass: f, received: f ? 'focused' : 'not focused' };
      })),
    toBeEmpty: (opts?: { timeout?: number }) =>
      assert('toBeEmpty', '', 'empty', opts, () => single((el) => {
        const v = ['INPUT', 'TEXTAREA'].includes(el.tagName) ? (el as HTMLInputElement).value : norm(el.textContent);
        return { pass: !v, received: JSON.stringify(v) };
      })),
    toHaveText: textMatcher('toHaveText', false),
    toContainText: textMatcher('toContainText', true),
    toHaveValue: (v: TextMatcher, opts?: { timeout?: number }) =>
      assert('toHaveValue', show(v), show(v), opts, () => single((el) => {
        const val = (el as HTMLInputElement).value ?? '';
        return { pass: isRegExp(v) ? v.test(val) : val === v, received: JSON.stringify(val) };
      })),
    toHaveCount: (n: number, opts?: { timeout?: number }) =>
      assert('toHaveCount', String(n), String(n), opts, () => {
        const c = loc.all_().length;
        return { pass: c === n, received: String(c) };
      }),
    toHaveAttribute: (name: string, value?: TextMatcher, opts?: { timeout?: number }) =>
      assert('toHaveAttribute', value === undefined ? q(name) : `${q(name)}, ${show(value)}`, value === undefined ? `attribute "${name}"` : `${name}=${show(value)}`, opts, () => single((el) => {
        const a = el.getAttribute(name);
        const pass = value === undefined ? a !== null : a !== null && (isRegExp(value) ? value.test(a) : a === value);
        return { pass, received: a === null ? '(no attribute)' : JSON.stringify(a) };
      })),
    toHaveClass: (cls: TextMatcher, opts?: { timeout?: number }) =>
      assert('toHaveClass', show(cls), show(cls), opts, () => single((el) => {
        const c = el.getAttribute('class') ?? '';
        return { pass: isRegExp(cls) ? cls.test(c) : c === cls, received: JSON.stringify(c) };
      })),
    toHaveId: (id: string, opts?: { timeout?: number }) => assert('toHaveId', show(id), show(id), opts, () => single((el) => ({ pass: el.id === id, received: JSON.stringify(el.id) }))),
    toHaveAccessibleName: (name: TextMatcher, opts?: { timeout?: number }) =>
      assert('toHaveAccessibleName', show(name), show(name), opts, () => single((el) => {
        const n = accessibleName(el);
        return { pass: isRegExp(name) ? name.test(n) : n === norm(name), received: JSON.stringify(n) };
      })),
    toHaveScreenshot: () => unsupported('expect(locator).toHaveScreenshot() (visual comparison)'),
  };
  return m;
}

function pageMatchers(rt: Runtime, page: Page, not: boolean, timeoutDefault: number): Record<string, Fn> {
  const poll = (name: string, expected: TextMatcher, read: () => string, opts?: { timeout?: number }) => {
    const site = new Error().stack;
    if (rt.cur) rt.cur.expects++;
    rt.totalExpects++;
    return rt.track(site, async (tk) => {
      const t = Math.min(opts?.timeout ?? timeoutDefault, 10000);
      const start = performance.now();
      let got = '';
      for (;;) {
        rt.checkAbort(tk);
        got = read();
        const pass = name === 'toHaveURL' ? urlMatches(got, expected) : isRegExp(expected) ? expected.test(got) : got === expected;
        if (pass !== not) {
          rt.step(`expect(page).${not ? 'not.' : ''}${name}(${show(expected)}) ✓`);
          return;
        }
        if (performance.now() - start > t) break;
        await sleep(40);
      }
      throw new PwError(`expect(page).${not ? 'not.' : ''}${name}(expected) failed\n\nExpected: ${not ? 'not ' : ''}${show(name === 'toHaveURL' && typeof expected === 'string' && !/^https?:/.test(expected) ? ORIGIN + (expected.startsWith('/') ? expected : '/' + expected) : expected)}\nReceived: ${JSON.stringify(got)}\nTimeout:  ${t}ms`);
    });
  };
  return {
    toHaveURL: (u: TextMatcher, o?: { timeout?: number }) => poll('toHaveURL', u, () => page.url(), o),
    toHaveTitle: (tt: TextMatcher, o?: { timeout?: number }) => poll('toHaveTitle', tt, () => rt.doc().title, o),
    toHaveScreenshot: () => unsupported('expect(page).toHaveScreenshot() (visual comparison)'),
  };
}

function withNot(make: (not: boolean) => Record<string, Fn>, label: string, rt: Runtime, actual: unknown, site?: string) {
  const build = (not: boolean): Record<string, unknown> => {
    const base = make(not);
    return new Proxy(base, {
      get(target, prop) {
        if (prop === 'not') return build(!not);
        if (typeof prop !== 'string') return undefined;
        if (prop in target) return target[prop];
        if (prop === 'then') return undefined;
        if (VALUE_MATCHERS.includes(prop) && label !== 'value') {
          rt.warn(`expect(${label}).${prop}() checks the ${label} OBJECT, not the page — it does not wait or look at the element. Use a web-first assertion like await expect(locator).toBeVisible() or toHaveText().`);
          return valueMatchers(rt, actual, not, site)[prop];
        }
        return () => unsupported(`expect(${label}).${prop}()`);
      },
    });
  };
  return build(false);
}

// ---------------- test DSL + runner ----------------
interface Suite {
  title: string;
  parent: Suite | null;
  beforeEach: Fn[];
  afterEach: Fn[];
  beforeAll: Fn[];
  afterAll: Fn[];
  skip: boolean;
  only: boolean;
}
interface TestDef {
  title: string;
  fn: Fn;
  suite: Suite;
  mode: 'run' | 'skip' | 'only';
}

function titlePath(t: TestDef): string {
  const parts: string[] = [];
  for (let s: Suite | null = t.suite; s; s = s.parent) if (s.title) parts.unshift(s.title);
  return [...parts, t.title].join(' › ');
}
function chainOf(s: Suite): Suite[] {
  const out: Suite[] = [];
  for (let x: Suite | null = s; x; x = x.parent) out.unshift(x);
  return out;
}

let sucrasePromise: Promise<typeof import('sucrase')> | null = null;
function loadSucrase() {
  sucrasePromise ??= import('sucrase');
  return sucrasePromise;
}
/** Preload the TypeScript transformer (small, ~100 KB) so the first run is fast. */
export function preloadPwRunner() {
  void loadSucrase();
}

export async function compileSpec(code: string): Promise<{ js?: string; error?: { message: string; line?: number } }> {
  try {
    const { transform } = await loadSucrase();
    const out = transform(code, { transforms: ['typescript', 'imports'], disableESTransforms: true, production: true });
    return { js: out.code };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    const m = msg.match(/\((\d+):(\d+)\)/);
    return { error: { message: `SyntaxError: ${msg.replace(/\s*\(\d+:\d+\)\s*$/, '')}`, line: m ? Number(m[1]) : undefined } };
  }
}

export async function runSpec(code: string, host: PwHost, opts: PwOptions): Promise<PwRunResult> {
  const startAll = performance.now();
  const rt = new Runtime(host, opts);
  const res: PwRunResult = { tests: [], logs: rt.logs, duration: 0, bugs: opts.bugs, expects: 0 };
  const compiled = await compileSpec(code);
  if (compiled.error || !compiled.js) {
    res.loadError = compiled.error;
    return res;
  }

  // --- registration ---
  const rootSuite: Suite = { title: '', parent: null, beforeEach: [], afterEach: [], beforeAll: [], afterAll: [], skip: false, only: false };
  let current = rootSuite;
  const tests: TestDef[] = [];
  let currentTitle = '';
  const add = (mode: TestDef['mode']) => (title: string, a?: unknown, b?: unknown) => {
    const fn = (typeof a === 'function' ? a : b) as Fn | undefined;
    if (typeof title !== 'string') throw new PwError('test() needs a title string first: test(\'title\', async ({ page }) => { ... })');
    if (typeof fn !== 'function') throw new PwError(`test('${title}') needs a function: test('${title}', async ({ page }) => { ... })`);
    tests.push({ title, fn, suite: current, mode });
  };
  const describe = (flag: 'none' | 'skip' | 'only') => (title: string | Fn, a?: unknown, b?: unknown) => {
    const t = typeof title === 'string' ? title : '';
    const cb = (typeof title === 'function' ? title : typeof a === 'function' ? a : b) as Fn;
    const s: Suite = { title: t, parent: current, beforeEach: [], afterEach: [], beforeAll: [], afterAll: [], skip: flag === 'skip', only: flag === 'only' };
    const prev = current;
    current = s;
    try {
      cb();
    } finally {
      current = prev;
    }
  };
  type TestFn = ((title: string, fn: Fn) => void) & Record<string, unknown>;
  const test = add('run') as unknown as TestFn;
  test.only = add('only');
  test.skip = (title?: unknown, fn?: unknown) => {
    if (typeof title === 'string' && typeof fn === 'function') return add('skip')(title, fn);
    if (title === undefined || title === true) throw new SkipSignal();
  };
  test.fixme = (title?: unknown, fn?: unknown) => {
    if (typeof title === 'string' && typeof fn === 'function') return add('skip')(title, fn);
    throw new SkipSignal();
  };
  test.fail = add('run');
  test.slow = () => undefined;
  test.setTimeout = () => undefined;
  test.use = () => undefined;
  const d = describe('none') as unknown as TestFn;
  d.only = describe('only');
  d.skip = describe('skip');
  d.serial = describe('none');
  d.parallel = describe('none');
  d.configure = () => undefined;
  test.describe = d;
  test.beforeEach = (fn: Fn) => current.beforeEach.push(fn);
  test.afterEach = (fn: Fn) => current.afterEach.push(fn);
  test.beforeAll = (fn: Fn) => current.beforeAll.push(fn);
  test.afterAll = (fn: Fn) => current.afterAll.push(fn);
  test.step = async (title: string, fn: Fn) => {
    rt.step(`step: ${title}`);
    return await fn();
  };
  test.info = () => ({ title: currentTitle, retry: 0, project: { name: 'chromium' } });

  const expect = ((actual: unknown, _msg?: string) => {
    const site = new Error().stack;
    if (actual instanceof Locator) return withNot((not) => locatorMatchers(rt, actual, not, rt.opts.expectTimeout), 'locator', rt, actual, site);
    if (actual instanceof Page) return withNot((not) => pageMatchers(rt, actual, not, rt.opts.expectTimeout), 'page', rt, actual, site);
    if (actual && typeof (actual as Promise<unknown>).then === 'function') {
      rt.warn('expect() received a Promise. Did you forget `await`? E.g. expect(await locator.textContent()).toBe(...) — or better, await expect(locator).toHaveText(...).');
    }
    return withNot((not) => valueMatchers(rt, actual, not, site), 'value', rt, actual, site);
  }) as unknown as Fn & Record<string, unknown>;
  expect.soft = expect;
  expect.configure = () => expect;

  const lib = { test, expect, devices: friendly({}, 'devices'), defineConfig: (c: unknown) => c };
  const req = (name: string) => {
    if (name === '@playwright/test') return lib;
    throw new PwError(`Cannot find module '${name}'. In this runner only '@playwright/test' can be imported — put page objects in the same file.`);
  };
  const noDom = (what: string) =>
    new Proxy(
      {},
      {
        get(_t, p) {
          if (typeof p === 'symbol') return undefined;
          throw new PwError(`${what} is not defined. Test code runs OUTSIDE the page (in Node.js in real Playwright), so there is no ${what} here. Use page.getByRole(...) / page.locator(...) to work with the page.`);
        },
      },
    );
  const consoleProxy = {
    log: (...a: unknown[]) => rt.logs.push(a.map((x) => (typeof x === 'string' ? x : x instanceof Locator ? `Locator@${x}` : JSON.stringify(x))).join(' ')),
  } as Record<string, Fn>;
  consoleProxy.info = consoleProxy.log;
  consoleProxy.warn = consoleProxy.log;
  consoleProxy.error = consoleProxy.log;
  consoleProxy.debug = consoleProxy.log;

  try {
    const exportsObj = {};
    const fn = new Function('require', 'exports', 'module', 'console', 'document', 'window', compiled.js);
    fn(req, exportsObj, { exports: exportsObj }, consoleProxy, noDom('document'), noDom('window'));
  } catch (e) {
    const err = e as Error;
    res.loadError = { message: `${err.name || 'Error'}: ${err.message}`, line: (err as PwError).line ?? userLine(err.stack) };
    return res;
  }
  if (!tests.length) {
    res.loadError = { message: 'No tests found. Write at least one test: test(\'title\', async ({ page }) => { ... });' };
    return res;
  }

  const anyOnly = tests.some((t) => t.mode === 'only' || chainOf(t.suite).some((s) => s.only));
  const ranBeforeAll = new Set<Suite>();

  for (const t of tests) {
    const title = titlePath(t);
    currentTitle = t.title;
    const chain = chainOf(t.suite);
    const skipped = t.mode === 'skip' || chain.some((s) => s.skip) || (anyOnly && !(t.mode === 'only' || chain.some((s) => s.only)));
    if (skipped) {
      res.tests.push({ title, status: 'skipped', duration: 0, steps: [], expects: 0, warnings: [] });
      continue;
    }
    opts.onTestStart?.(title);
    const ctx: TestCtx = { steps: [], expects: 0, warnings: [], pending: new Set(), token: { aborted: false } };
    rt.cur = ctx;
    host.app.reset(opts.bugs);
    const page = friendly(new Page(rt), 'page');
    const fixtures = { page, browserName: 'chromium', baseURL: ORIGIN, context: friendly({}, 'context'), request: friendly({}, 'request') };
    const info = { title: t.title, titlePath: title.split(' › '), retry: 0, project: { name: 'chromium' }, status: 'passed' };
    const start = performance.now();
    let error: PwTestResult['error'];
    let status: PwTestResult['status'] = 'passed';
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const body = (async () => {
        for (const s of chain)
          if (!ranBeforeAll.has(s)) {
            ranBeforeAll.add(s);
            for (const h of s.beforeAll) await h({ browserName: 'chromium' });
          }
        for (const s of chain) for (const h of s.beforeEach) await h(fixtures, info);
        await t.fn(fixtures, info);
      })();
      body.catch(() => undefined); // if the timeout wins, the abandoned body must not cause an unhandled rejection
      const timeout = new Promise<never>((_, rej) => {
        timer = setTimeout(() => rej(new PwError(`Test timeout of ${rt.opts.testTimeout}ms exceeded.`)), rt.opts.testTimeout);
      });
      await Promise.race([body, timeout]);
      await sleep(0);
      if (ctx.pending.size) {
        throw new PwError('The test finished while an action or assertion was still running — you probably forgot `await`.\nEvery page action and every expect(locator) needs await, e.g.\n  await page.getByRole(\'button\', { name: \'Log in\' }).click();\n  await expect(page.getByRole(\'heading\')).toBeVisible();');
      }
    } catch (e) {
      if (e instanceof SkipSignal) status = 'skipped';
      else {
        status = 'failed';
        const err = e as PwError;
        const isPw = e instanceof PwError;
        error = { message: isPw ? err.message : `${err?.name ?? 'Error'}: ${err?.message ?? String(e)}`, line: err?.line ?? userLine(err?.stack) };
      }
    } finally {
      if (timer) clearTimeout(timer);
      ctx.token.aborted = true;
      info.status = status;
      for (const s of [...chain].reverse())
        for (const h of s.afterEach) {
          try {
            await h(fixtures, info);
          } catch {
            /* ignore afterEach errors */
          }
        }
    }
    if (status === 'passed' && ctx.expects === 0) ctx.warnings.push('This test has no assertions (expect). It will pass even if the app is broken — add at least one await expect(...).');
    res.tests.push({ title, status, duration: Math.round(performance.now() - start), error, steps: ctx.steps, expects: ctx.expects, warnings: ctx.warnings });
    rt.cur = null;
  }
  res.duration = Math.round(performance.now() - startAll);
  res.expects = rt.totalExpects;
  return res;
}

class SkipSignal extends Error {}
