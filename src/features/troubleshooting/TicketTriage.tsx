import { useState } from 'react';
import { Icon } from '../../components/Icon';
import { SimBadge } from '../../components/ui';
import { Blocks } from '../../components/RichText';
import type { Block } from '../../types';

const LEVELS = ['Critical', 'High', 'Medium', 'Low'] as const;
type Level = (typeof LEVELS)[number];

const TICKETS: { id: string; text: string; who: string; best: Level; why: string }[] = [
  { id: 't1', who: 'Billing Team (15 people)', text: 'The billing system is down — no customer payments can be processed.', best: 'Critical', why: 'Many people + a direct impact on company revenue. Do this first!' },
  { id: 't2', who: 'New HR staff member', text: 'Cannot log in to the computer; has an onboarding meeting in 30 mins.', best: 'High', why: 'Only one person, but they cannot work and there is a deadline.' },
  { id: 't3', who: 'Accounting staff', text: 'Excel files open slowly, but it still works.', best: 'Medium', why: 'One user, with a workaround — it can follow the urgent tickets.' },
  { id: 't4', who: 'Reception', text: 'Wants the PC wallpaper changed to the company logo.', best: 'Low', why: 'A cosmetic request — no effect on work.' },
  { id: 't5', who: 'Sales Manager', text: 'The conference room projector is not working; client presentation in 15 mins.', best: 'High', why: 'High urgency (client meeting) and business impact, but the whole company is not affected.' },
];

export function TicketTriage({ onEvent }: { onEvent?: (e: string) => void }) {
  const [picks, setPicks] = useState<Record<string, Level>>({});
  const set = (id: string, l: Level) => {
    const next = { ...picks, [id]: l };
    setPicks(next);
    if (Object.keys(next).length === TICKETS.length) onEvent?.('triage:done');
  };
  const dist = (a: Level, b: Level) => Math.abs(LEVELS.indexOf(a) - LEVELS.indexOf(b));
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-950/50 p-3">
      <div className="mb-3 flex items-center gap-2 text-xs text-slate-400">
        <Icon name="Ticket" className="h-4 w-4" /> Morning ticket queue <SimBadge label="PRACTICE" />
      </div>
      <ul className="space-y-2">
        {TICKETS.map((t) => {
          const p = picks[t.id];
          return (
            <li key={t.id} className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
              <div className="text-xs text-slate-400">{t.who}</div>
              <div className="mb-2 text-sm text-slate-100">{t.text}</div>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label={`Priority for: ${t.text}`}>
                {LEVELS.map((l) => (
                  <button key={l} type="button" aria-pressed={p === l} onClick={() => set(t.id, l)} className={`rounded-lg border px-2.5 py-1 text-xs font-semibold focus-ring ${p === l ? 'border-violet-400 bg-violet-500/30 text-white' : 'border-slate-700 text-slate-300 hover:border-slate-500'}`}>
                    {l}
                  </button>
                ))}
              </div>
              {p && (
                <div className={`anim-up mt-2 rounded-md p-2 text-xs ${p === t.best ? 'bg-emerald-500/10 text-emerald-200' : dist(p, t.best) === 1 ? 'bg-sky-500/10 text-sky-200' : 'bg-amber-500/10 text-amber-200'}`}>
                  <b>Migs:</b> {p === t.best ? 'I agree! ' : dist(p, t.best) === 1 ? `Close! I would put ${t.best}. ` : `Hmm, I would call this ${t.best}. `}
                  {t.why}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function InfoPanel({ title, blocks, onEvent }: { title: string; blocks: Block[]; onEvent?: (e: string) => void }) {
  const items = blocks.flatMap((b) => (b.type === 'list' ? b.items : []));
  const [checked, setChecked] = useState<boolean[]>(() => items.map(() => false));
  const toggle = (i: number) => {
    const next = checked.map((c, j) => (j === i ? !c : c));
    setChecked(next);
    if (next.every(Boolean)) onEvent?.('info:read');
  };
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-950/50 p-4">
      <div className="mb-3 flex items-center gap-2 font-semibold text-white"><Icon name="ClipboardList" className="h-5 w-5 text-cyan-300" /> {title}</div>
      {items.length ? (
        <ul className="space-y-2">
          {items.map((it, i) => (
            <li key={i}>
              <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-800 bg-slate-900/50 p-3 text-sm hover:border-slate-600">
                <input type="checkbox" checked={checked[i]} onChange={() => toggle(i)} className="mt-0.5 h-4 w-4 accent-violet-500" />
                <span className={checked[i] ? 'text-slate-400 line-through' : 'text-slate-200'}>{it}</span>
              </label>
            </li>
          ))}
        </ul>
      ) : (
        <>
          <Blocks blocks={blocks} />
          <button type="button" className="mt-3 rounded-lg bg-violet-600 px-3 py-1.5 text-sm font-semibold text-white focus-ring" onClick={() => onEvent?.('info:read')}>I've read it</button>
        </>
      )}
    </div>
  );
}
