import { useUi } from '../hooks/useUi';
import { Icon } from './Icon';

const TONES = {
  success: 'border-emerald-500/40 from-emerald-500/20',
  info: 'border-cyan-500/40 from-cyan-500/20',
  warn: 'border-amber-500/40 from-amber-500/20',
  achievement: 'border-violet-400/50 from-violet-500/30',
};

export function Toasts() {
  const { toasts, dismissToast } = useUi();
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[55] flex w-[min(92vw,380px)] flex-col gap-2" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`anim-up pointer-events-auto flex gap-3 rounded-xl border bg-gradient-to-r to-slate-900 p-3 shadow-2xl backdrop-blur ${TONES[t.tone]}`} role="status">
          <Icon name={t.icon ?? (t.tone === 'achievement' ? 'Award' : t.tone === 'warn' ? 'AlertTriangle' : 'CheckCircle2')} className="mt-0.5 h-5 w-5 shrink-0 text-white" />
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-white">{t.title}</div>
            {t.body && <div className="text-xs text-slate-300">{t.body}</div>}
          </div>
          <button type="button" onClick={() => dismissToast(t.id)} className="self-start rounded p-0.5 text-slate-400 hover:text-white focus-ring" aria-label="Close notification">
            <Icon name="X" className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
