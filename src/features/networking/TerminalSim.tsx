import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { NetScenarioId } from '../../types';
import { NET_SCENARIOS, runCommand, type NetState } from './terminalEngine';
import { useGameOptional } from '../../hooks/useGame';
import { SimBadge } from '../../components/ui';

const SUGGESTIONS = ['ipconfig', 'ipconfig /all', 'ping 192.168.1.1', 'ping 8.8.8.8', 'ping google.com', 'nslookup google.com', 'ipconfig /renew', 'ipconfig /flushdns', 'tracert google.com', 'help'];

export function TerminalSim({ net, onEvent, onCommand }: { net: NetScenarioId; onEvent?: (e: string) => void; onCommand?: (cmd: string, events: string[]) => void }) {
  const game = useGameOptional();
  const [state, setState] = useState<NetState>(() => NET_SCENARIOS[net]());
  const [lines, setLines] = useState<{ kind: 'in' | 'out'; text: string }[]>([
    { kind: 'out', text: 'Microsoft Windows [Version 10.0.26100.2605]  — SIMULATED TERMINAL\n(c) IT Quest Training Simulator. Commands here do not run on your real computer.\nType "help" for a list of commands.\n' },
  ]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [hIdx, setHIdx] = useState(-1);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const prompt = `C:\\Users\\apprentice>`;

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' });
  }, [lines]);

  const exec = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) {
      setLines((l) => [...l, { kind: 'in', text: '' }]);
      return;
    }
    const { result, state: next } = runCommand(state, cmd);
    setState(next);
    if (result.clear) setLines([]);
    else setLines((l) => [...l, { kind: 'in', text: cmd }, { kind: 'out', text: result.output }]);
    setHistory((h) => [cmd, ...h].slice(0, 50));
    setHIdx(-1);
    result.events.forEach((e) => onEvent?.(e));
    onCommand?.(cmd.toLowerCase().replace(/\s+/g, ' '), result.events);
    if (result.events.some((e) => e !== 'cmd:unknown') && result.events.length) game?.recordCommand(cmd);
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      exec(input);
      setInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const i = Math.min(history.length - 1, hIdx + 1);
      if (history[i] !== undefined) {
        setHIdx(i);
        setInput(history[i]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const i = hIdx - 1;
      setHIdx(Math.max(-1, i));
      setInput(i >= 0 ? history[i] : '');
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-700 bg-black shadow-inner">
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 bg-[#1b2030] px-3 py-1.5">
        <div className="flex items-center gap-2 text-xs text-slate-300">
          <span className="flex gap-1" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
          </span>
          Command Prompt
        </div>
        <SimBadge label="SIMULATED TERMINAL" />
      </div>
      <div className="h-72 overflow-y-auto p-3 font-mono text-[12.5px] leading-relaxed text-slate-200" onClick={() => inputRef.current?.focus()} role="log" aria-live="polite" aria-label="Terminal output">
        {lines.map((l, i) =>
          l.kind === 'in' ? (
            <div key={i} className="whitespace-pre-wrap text-emerald-300">
              <span className="text-slate-400">{prompt}</span>
              {l.text}
            </div>
          ) : (
            <pre key={i} className="whitespace-pre-wrap font-mono">{l.text}</pre>
          ),
        )}
        <div className="flex items-center">
          <label htmlFor={`term-${net}`} className="shrink-0 text-slate-400">{prompt}</label>
          <input
            id={`term-${net}`}
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKey}
            className="w-full bg-transparent font-mono text-emerald-300 caret-emerald-300 outline-none"
            autoComplete="off"
            spellCheck={false}
            autoCapitalize="off"
            aria-label="Type a command and press Enter"
          />
        </div>
        <div ref={endRef} />
      </div>
      <div className="flex flex-wrap gap-1.5 border-t border-slate-800 bg-slate-950 p-2">
        <span className="self-center text-[11px] text-slate-500">Quick insert:</span>
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => {
              setInput(s);
              inputRef.current?.focus();
            }}
            className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-slate-300 hover:border-emerald-500/60 hover:text-emerald-300 focus-ring"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
