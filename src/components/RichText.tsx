import { Fragment, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Block } from '../types';
import { Icon } from './Icon';

/** Inline formatter: **bold**, *italic*, `code`. */
function inline(text: string, keyPrefix = ''): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const tok = m[0];
    const k = `${keyPrefix}-${i++}`;
    if (tok.startsWith('**')) out.push(<strong key={k} className="font-semibold text-white">{tok.slice(2, -2)}</strong>);
    else if (tok.startsWith('`')) out.push(<code key={k} className="rounded bg-slate-800/80 px-1.5 py-0.5 font-mono text-[0.85em] text-cyan-200 [overflow-wrap:anywhere]">{tok.slice(1, -1)}</code>);
    else out.push(<em key={k} className="text-slate-200">{tok.slice(1, -1)}</em>);
    last = m.index + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** Text that can contain ```code blocks``` and line breaks. */
export function RichText({ text, className = '' }: { text: string; className?: string }) {
  const parts = text.split(/```(?:\w+)?\n?/);
  return (
    <div className={className}>
      {parts.map((p, idx) =>
        idx % 2 === 1 ? (
          <pre key={idx} className="my-2 overflow-x-auto rounded-lg border border-slate-700/60 bg-slate-950/80 p-3 font-mono text-sm leading-relaxed text-slate-200">
            {p.replace(/\n$/, '')}
          </pre>
        ) : (
          <Fragment key={idx}>
            {p
              .split('\n')
              .filter((line, li, arr) => !(line === '' && (li === 0 || li === arr.length - 1)))
              .map((line, li) => (
                <span key={li} className="block">
                  {inline(line, `${idx}-${li}`)}
                </span>
              ))}
          </Fragment>
        ),
      )}
    </div>
  );
}

export function Inline({ text }: { text: string }) {
  return <>{inline(text)}</>;
}

const TIP_STYLE = {
  tip: { box: 'border-cyan-500/30 bg-cyan-500/10', icon: 'Lightbulb', color: 'text-cyan-300', label: 'Tip' },
  warn: { box: 'border-amber-500/30 bg-amber-500/10', icon: 'AlertTriangle', color: 'text-amber-300', label: 'Careful' },
  info: { box: 'border-violet-500/30 bg-violet-500/10', icon: 'Info', color: 'text-violet-300', label: 'Note' },
} as const;

/** Link that opens a code example in the matching playground (used in the Lesson Hub). */
export function playgroundLink(lang: string | undefined, src: string): string | null {
  if (lang === 'sql') return `/playground/sql?code=${encodeURIComponent(src)}`;
  if (lang === 'python') return `/playground/python?code=${encodeURIComponent(src)}`;
  if (lang === 'playwright') return `/playground/playwright?code=${encodeURIComponent(src)}`;
  return null;
}

export function Blocks({ blocks, tryIt = false }: { blocks: Block[]; tryIt?: boolean }) {
  return (
    <div className="space-y-4 text-slate-300 leading-relaxed">
      {blocks.map((b, i) => {
        switch (b.type) {
          case 'p':
            return <p key={i}>{inline(b.text, String(i))}</p>;
          case 'h':
            return <h3 key={i} className="pt-2 text-lg font-semibold text-white">{inline(b.text, String(i))}</h3>;
          case 'term':
            return (
              <div key={i} className="rounded-xl border border-slate-700/60 bg-slate-900/60 p-4">
                <div className="mb-1 font-semibold text-cyan-300">{b.term}</div>
                <div>{inline(b.def, String(i))}</div>
              </div>
            );
          case 'list': {
            const L = b.ordered ? 'ol' : 'ul';
            return (
              <L key={i} className={`space-y-1.5 pl-6 ${b.ordered ? 'list-decimal' : 'list-disc'} marker:text-violet-400`}>
                {b.items.map((it, j) => (
                  <li key={j}>{inline(it, `${i}-${j}`)}</li>
                ))}
              </L>
            );
          }
          case 'tip': {
            const s = TIP_STYLE[b.tone ?? 'tip'];
            return (
              <div key={i} className={`flex gap-3 rounded-xl border p-4 ${s.box}`}>
                <Icon name={s.icon} className={`mt-0.5 h-5 w-5 shrink-0 ${s.color}`} />
                <div>
                  <span className={`mr-1 font-semibold ${s.color}`}>{s.label}:</span>
                  {inline(b.text, String(i))}
                </div>
              </div>
            );
          }
          case 'code': {
            const to = tryIt ? playgroundLink(b.lang, b.code) : null;
            return (
              <div key={i}>
                <pre className="overflow-x-auto rounded-xl border border-slate-700/60 bg-slate-950/80 p-4 font-mono text-sm leading-relaxed text-slate-200">
                  {b.code}
                </pre>
                {to && (
                  <Link to={to} className="mt-1.5 inline-flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-slate-700 focus-ring">
                    <Icon name="Play" className="h-3.5 w-3.5" /> Try it in the {b.lang === 'sql' ? 'SQL' : b.lang === 'playwright' ? 'Playwright' : 'Python'} Playground
                  </Link>
                )}
              </div>
            );
          }
          case 'compare':
            return (
              <div key={i} className="grid gap-3 sm:grid-cols-2">
                {[b.left, b.right].map((side, j) => (
                  <div key={j} className={`rounded-xl border p-4 ${j === 0 ? 'border-violet-500/30 bg-violet-500/5' : 'border-cyan-500/30 bg-cyan-500/5'}`}>
                    <div className={`mb-2 font-semibold ${j === 0 ? 'text-violet-300' : 'text-cyan-300'}`}>{side.title}</div>
                    <ul className="list-disc space-y-1 pl-5 text-sm">
                      {side.items.map((it, k) => (
                        <li key={k}>{inline(it, `${i}-${j}-${k}`)}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            );
          case 'table':
            return (
              <div key={i} className="overflow-x-auto rounded-xl border border-slate-700/60">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-800/70 text-slate-200">
                    <tr>
                      {b.headers.map((h) => (
                        <th key={h} scope="col" className="px-3 py-2 font-semibold">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r, j) => (
                      <tr key={j} className="border-t border-slate-800 odd:bg-slate-900/40">
                        {r.map((c, k) => (
                          <td key={k} className="px-3 py-2 align-top">{inline(c, `${i}-${j}-${k}`)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case 'quote':
            return (
              <blockquote key={i} className="border-l-4 border-violet-500 pl-4 italic">
                {inline(b.text, String(i))} <span className="not-italic text-slate-400">— {b.who}</span>
              </blockquote>
            );
        }
      })}
    </div>
  );
}
