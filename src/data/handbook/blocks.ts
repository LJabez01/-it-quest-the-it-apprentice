// Small helpers that keep the handbook content files short and readable.
import type { Block } from '../../types';

export const p = (text: string): Block => ({ type: 'p', text });
export const h = (text: string): Block => ({ type: 'h', text });
export const term = (t: string, def: string): Block => ({ type: 'term', term: t, def });
export const ul = (...items: string[]): Block => ({ type: 'list', items });
export const ol = (...items: string[]): Block => ({ type: 'list', items, ordered: true });
export const tip = (text: string): Block => ({ type: 'tip', tone: 'tip', text });
export const warn = (text: string): Block => ({ type: 'tip', tone: 'warn', text });
export const note = (text: string): Block => ({ type: 'tip', tone: 'info', text });
/** lang 'sql', 'python' and 'playwright' examples get a "Try it" button in the Lesson Hub, so they must run in the playgrounds. */
export const code = (lang: 'sql' | 'python' | 'playwright' | 'text', src: string): Block => ({ type: 'code', lang, code: src });
export const table = (headers: string[], ...rows: string[][]): Block => ({ type: 'table', headers, rows });
export const compare = (leftTitle: string, left: string[], rightTitle: string, right: string[]): Block => ({
  type: 'compare',
  left: { title: leftTitle, items: left },
  right: { title: rightTitle, items: right },
});
