import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';

export interface Toast {
  id: number;
  title: string;
  body?: string;
  tone: 'success' | 'info' | 'warn' | 'achievement';
  icon?: string;
}

export interface Celebration {
  kind: 'level' | 'world' | 'achievement' | 'milestone';
  title: string;
  body: string;
  icon?: string;
}

interface UiCtx {
  toasts: Toast[];
  toast: (t: Omit<Toast, 'id'>) => void;
  dismissToast: (id: number) => void;
  celebration: Celebration | null;
  celebrate: (c: Celebration) => void;
  closeCelebration: () => void;
}

const Ctx = createContext<UiCtx | null>(null);

export function UiProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [queue, setQueue] = useState<Celebration[]>([]);
  const idRef = useRef(1);

  const dismissToast = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const toast = useCallback(
    (t: Omit<Toast, 'id'>) => {
      const id = idRef.current++;
      setToasts((list) => [...list.slice(-3), { ...t, id }]);
      window.setTimeout(() => dismissToast(id), 5000);
    },
    [dismissToast],
  );
  const celebrate = useCallback((c: Celebration) => setQueue((q) => [...q, c]), []);
  const closeCelebration = useCallback(() => setQueue((q) => q.slice(1)), []);

  const value = useMemo(
    () => ({ toasts, toast, dismissToast, celebration: queue[0] ?? null, celebrate, closeCelebration }),
    [toasts, toast, dismissToast, queue, celebrate, closeCelebration],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useUi() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useUi must be inside UiProvider');
  return c;
}
