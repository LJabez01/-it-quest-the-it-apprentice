import { useEffect, useRef, useState } from 'react';
import type { ChatScenarioId } from '../../types';
import { Icon } from '../../components/Icon';
import { Button, SimBadge } from '../../components/ui';

interface Q {
  id: string;
  q: string;
  a: string;
  relevant: boolean;
  finding?: string;
}
const CHATS: Record<ChatScenarioId, { user: string; dept: string; opening: string; questions: Q[] }> = {
  printer: {
    user: 'Liza',
    dept: 'HR',
    opening: 'The printer is not working!! I need to print contracts before 11!',
    questions: [
      { id: 'when', q: 'When did the printer last work?', a: 'It was fine yesterday. This only started this morning.', relevant: true, finding: 'Started this morning (worked yesterday).' },
      { id: 'error', q: 'Did an error message appear on the computer?', a: 'I think it says "Printer offline" at the bottom.', relevant: true, finding: 'Error: "Printer offline".' },
      { id: 'others', q: 'Can the other HR staff not print either?', a: 'Right, Joy cannot print either.', relevant: true, finding: 'Several users are affected → not just one PC.' },
      { id: 'change', q: 'Was anything changed around the printer?', a: 'Oh, maintenance moved the printer to the other desk earlier.', relevant: true, finding: 'The printer was moved this morning.' },
      { id: 'color', q: 'What color is the printer?', a: 'White... why?', relevant: false },
      { id: 'blame', q: 'What did you mess with?', a: '(a bit annoyed) I did not touch anything!', relevant: false },
    ],
  },
  'slow-laptop': {
    user: 'Andrea',
    dept: 'Sales',
    opening: 'My laptop is so slow, like a turtle! I cannot work properly.',
    questions: [
      { id: 'when', q: 'When did this start?', a: 'About 3 days ago. Before that, it was fine.', relevant: true, finding: 'Started 3 days ago.' },
      { id: 'change', q: 'Did you install anything, or did anything change 3 days ago?', a: 'Hmm, I installed a browser extension for coupons... and I think Windows updated.', relevant: true, finding: 'New browser extension + Windows update 3 days ago.' },
      { id: 'when-slow', q: 'Is it always slow, or only when you do something specific?', a: 'Especially when Chrome is open. When Chrome is closed, it is mostly okay.', relevant: true, finding: 'Slower when Chrome is open.' },
      { id: 'error', q: 'Do any errors or pop-ups appear?', a: 'Sometimes ads pop up even when no website is open.', relevant: true, finding: 'Strange ads/pop-ups → possibly adware.' },
      { id: 'brand', q: 'What brand is your laptop bag?', a: 'Huh? I do not know...', relevant: false },
      { id: 'buy', q: 'Do you want to buy a new laptop already?', a: 'Why, is it really broken? 😟', relevant: false },
    ],
  },
};

export function SupportChat({ scenario, onEvent }: { scenario: ChatScenarioId; onEvent?: (e: string) => void }) {
  const chat = CHATS[scenario];
  const [asked, setAsked] = useState<string[]>([]);
  const [showSummary, setShowSummary] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const relevantCount = asked.filter((id) => chat.questions.find((q) => q.id === id)?.relevant).length;

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [asked]);

  const ask = (q: Q) => {
    if (asked.includes(q.id)) return;
    const next = [...asked, q.id];
    setAsked(next);
    onEvent?.(q.relevant ? 'chat:relevant' : 'chat:irrelevant');
    const rel = next.filter((id) => chat.questions.find((x) => x.id === id)?.relevant).length;
    if (rel >= 3) onEvent?.('chat:relevant-3');
  };

  return (
    <div className="grid gap-3 rounded-xl border border-slate-700 bg-slate-950/50 p-3 md:grid-cols-[1fr_260px]">
      <div className="flex flex-col">
        <div className="mb-2 flex items-center gap-2 text-xs text-slate-400">
          <Icon name="MessageCircle" className="h-4 w-4" /> Chat with {chat.user} ({chat.dept}) <SimBadge label="ROLEPLAY" />
        </div>
        <div className="max-h-72 min-h-48 space-y-2 overflow-y-auto rounded-lg bg-slate-900/60 p-3 text-sm" aria-live="polite">
          <Bubble who={chat.user} text={chat.opening} />
          {asked.map((id) => {
            const q = chat.questions.find((x) => x.id === id)!;
            return (
              <div key={id} className="space-y-2">
                <Bubble me text={q.q} />
                <Bubble who={chat.user} text={q.a} />
                <div className={`text-center text-[11px] ${q.relevant ? 'text-emerald-300' : 'text-amber-300'}`}>
                  {q.relevant ? '✓ Useful info!' : '✗ Did not help much with the diagnosis'}
                </div>
              </div>
            );
          })}
          <div ref={endRef} />
        </div>
      </div>
      <div className="space-y-2">
        <div className="text-xs font-semibold text-slate-300">Choose a question:</div>
        {chat.questions.map((q) => (
          <button key={q.id} type="button" disabled={asked.includes(q.id)} onClick={() => ask(q)} className="w-full rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-left text-xs hover:border-violet-500/60 disabled:opacity-40 focus-ring">
            {q.q}
          </button>
        ))}
        <div className="pt-1 text-xs text-slate-400">Relevant questions: <b className="text-white">{relevantCount}</b></div>
        <Button size="sm" variant="secondary" icon="ClipboardList" disabled={relevantCount < 1} onClick={() => { setShowSummary(true); onEvent?.('chat:summary'); }}>
          View summary
        </Button>
        {showSummary && (
          <div className="anim-up rounded-lg border border-cyan-500/30 bg-cyan-500/10 p-2 text-xs text-cyan-100">
            <b>Information gathered:</b>
            <ul className="mt-1 list-disc pl-4">
              {chat.questions.filter((q) => q.relevant && asked.includes(q.id)).map((q) => <li key={q.id}>{q.finding}</li>)}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

function Bubble({ who, text, me }: { who?: string; text: string; me?: boolean }) {
  return (
    <div className={`flex ${me ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[85%] rounded-2xl px-3 py-2 ${me ? 'rounded-br-sm bg-violet-600/70 text-white' : 'rounded-bl-sm bg-slate-800 text-slate-100'}`}>
        {!me && <div className="text-[10px] font-semibold text-cyan-300">{who}</div>}
        {me && <div className="text-[10px] font-semibold text-violet-200">You</div>}
        {text}
      </div>
    </div>
  );
}
