import { useEffect, useRef, useState, type MutableRefObject } from 'react';
import type { BugId } from '../../types';
import { Icon } from '../../components/Icon';
import { ShopApp, SHOP_CSS } from './shopApp';

export interface ShopHandle {
  app: ShopApp | null;
  doc: Document | null;
  win: Window | null;
}

const SRC = `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${SHOP_CSS}</style></head><body><div id="app"></div></body></html>`;

/**
 * The ShopLite demo store inside an iframe, with a fake browser bar.
 * `handle` gives the manual-testing widgets and the Playwright-style runner access to the app.
 */
export function ShopFrame({
  bugs,
  onEvent,
  startPath = '/login',
  height = 440,
  handle,
  locked = false,
}: {
  bugs: BugId[];
  onEvent?: (e: string) => void;
  startPath?: string;
  height?: number;
  handle?: MutableRefObject<ShopHandle>;
  locked?: boolean; // runner is driving: disable the address bar
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const app = useRef<ShopApp | null>(null);
  const emit = useRef(onEvent);
  emit.current = onEvent;
  const [url, setUrl] = useState('about:blank');
  const [typed, setTyped] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const bugKey = bugs.join(',');

  const onLoad = () => {
    const doc = frame.current?.contentDocument;
    const win = frame.current?.contentWindow;
    if (!doc || !win || !doc.getElementById('app')) return;
    const a = new ShopApp(doc, bugs, (e) => emit.current?.(e));
    a.onNavigate = (u) => {
      setUrl(u);
      setTitle(doc.title);
    };
    app.current = a;
    if (handle) handle.current = { app: a, doc, win };
    if (startPath) a.goto(startPath);
  };

  // A different build = a fresh app session with the new defects.
  useEffect(() => {
    if (!app.current) return;
    app.current.reset(bugs);
    if (startPath) app.current.goto(startPath);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bugKey]);

  const go = () => {
    if (typed !== null && app.current) app.current.goto(typed);
    setTyped(null);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-600 bg-slate-200">
      <div className="flex items-center gap-1.5 border-b border-slate-300 bg-slate-100 px-2 py-1.5">
        <button type="button" className="rounded p-1 text-slate-600 hover:bg-slate-200 disabled:opacity-40 focus-ring" onClick={() => app.current?.back()} disabled={locked} aria-label="Back in ShopLite">
          <Icon name="ArrowLeft" className="h-4 w-4" />
        </button>
        <button type="button" className="rounded p-1 text-slate-600 hover:bg-slate-200 disabled:opacity-40 focus-ring" onClick={() => app.current?.reload()} disabled={locked} aria-label="Reload ShopLite page">
          <Icon name="RefreshCw" className="h-4 w-4" />
        </button>
        <form
          className="min-w-0 flex-1"
          onSubmit={(e) => {
            e.preventDefault();
            go();
          }}
        >
          <label className="sr-only" htmlFor={`addr-${bugKey}`}>ShopLite address bar</label>
          <input
            id={`addr-${bugKey}`}
            value={typed ?? url}
            onChange={(e) => setTyped(e.target.value)}
            onBlur={() => setTyped(null)}
            disabled={locked}
            spellCheck={false}
            className="w-full rounded-full border border-slate-300 bg-white px-3 py-1 font-mono text-xs text-slate-700 outline-none focus:border-indigo-400"
          />
        </form>
        <button
          type="button"
          className="rounded px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-200 disabled:opacity-40 focus-ring"
          onClick={() => {
            app.current?.reset();
            app.current?.goto('/login');
            onEvent?.('qa:session-reset');
          }}
          disabled={locked}
          title="Log out, empty the cart, and start a fresh session (like clearing cookies)"
        >
          Reset session
        </button>
      </div>
      <div className="truncate bg-slate-50 px-3 py-0.5 text-[11px] text-slate-500" aria-hidden="true">{title || 'ShopLite'}</div>
      <iframe ref={frame} title="ShopLite demo store (application under test)" srcDoc={SRC} onLoad={onLoad} className="block w-full bg-white" style={{ height }} />
    </div>
  );
}
