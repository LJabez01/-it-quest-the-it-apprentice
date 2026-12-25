import { useMemo } from 'react';
import { useUi } from '../hooks/useUi';
import { useGame } from '../hooks/useGame';
import { Icon } from './Icon';
import { Button } from './ui';

const COLORS = ['#a78bfa', '#22d3ee', '#60a5fa', '#f472b6', '#facc15', '#34d399'];

export function Confetti({ count = 60 }: { count?: number }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.8,
        duration: 2.2 + Math.random() * 1.8,
        color: COLORS[i % COLORS.length],
        rotate: Math.random() * 360,
      })),
    [count],
  );
  return (
    <div aria-hidden="true">
      {pieces.map((p, i) => (
        <span key={i} className="confetti-piece" style={{ left: `${p.left}vw`, background: p.color, animationDelay: `${p.delay}s`, animationDuration: `${p.duration}s`, transform: `rotate(${p.rotate}deg)` }} />
      ))}
    </div>
  );
}

export function CelebrationOverlay() {
  const { celebration, closeCelebration } = useUi();
  const { state } = useGame();
  if (!celebration) return null;
  if (!state.settings.showCelebrations && celebration.kind !== 'world') {
    // Even when celebrations are turned off, close right away so it does not stay in the queue
    queueMicrotask(closeCelebration);
    return null;
  }
  return (
    <div className="fixed inset-0 z-[58] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={celebration.title}>
      <Confetti />
      <div className="anim-pop relative w-full max-w-md overflow-hidden rounded-3xl border border-violet-400/40 bg-gradient-to-b from-slate-900 to-[#0b1024] p-8 text-center shadow-2xl shadow-violet-900/50">
        <div className="absolute inset-x-0 -top-24 mx-auto h-48 w-48 rounded-full bg-violet-500/30 blur-3xl" aria-hidden="true" />
        <div className="anim-float relative mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-400 shadow-lg">
          <Icon name={celebration.icon ?? 'Sparkles'} className="h-10 w-10 text-slate-950" />
        </div>
        <div className="relative text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">
          {celebration.kind === 'level' ? 'Level Up' : celebration.kind === 'world' ? 'World Unlocked' : celebration.kind === 'milestone' ? 'Milestone' : 'Achievement'}
        </div>
        <h2 className="relative mt-2 text-2xl font-black text-white">{celebration.title}</h2>
        <p className="relative mt-3 text-slate-300">{celebration.body}</p>
        <Button className="relative mt-6" size="lg" onClick={closeCelebration} autoFocus>
          Nice! Let's keep going
        </Button>
      </div>
    </div>
  );
}
