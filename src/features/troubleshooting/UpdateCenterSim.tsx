import { useState } from 'react';
import { Icon } from '../../components/Icon';
import { Button, SimBadge } from '../../components/ui';

type View = 'main' | 'history' | 'optional';

const PENDING = [
  { id: 'cu', name: '2026-12 Cumulative Update for Windows 11 Version 24H2 (KB5099123)', type: 'Security + quality', note: 'Fixes 37 vulnerabilities, including 2 that are "actively exploited".' },
  { id: 'defender', name: 'Security Intelligence Update for Microsoft Defender Antivirus', type: 'Security', note: 'New virus definitions — these should always be up to date.' },
  { id: 'net', name: '2026-12 .NET Framework Cumulative Update', type: 'Quality', note: 'Bug fixes and stability.' },
];
const OPTIONAL = [
  { id: 'gpu', name: 'Intel Corporation - Display - 31.0.101.5600', note: 'A new display driver. Only install it if there is a display problem or IT recommends it.' },
  { id: 'audio', name: 'Realtek Semiconductor Corp. - Audio - 6.0.9650.1', note: 'Audio driver update.' },
];
const HISTORY = [
  { name: '2026-11 Cumulative Update for Windows 11 (KB5098001)', date: '11/12/2026', status: 'Successfully installed' },
  { name: 'HP Inc. - Printer - 2.3.1', date: '4/2/2026', status: 'Successfully installed' },
  { name: '2026-10 Cumulative Update for Windows 11 (KB5097002)', date: '10/14/2026', status: 'Failed to install — 0x800f0922 (retried and succeeded on 10/15)' },
  { name: 'Windows 11, version 24H2 (Feature update)', date: '6/3/2026', status: 'Successfully installed' },
];

export function UpdateCenterSim({ onEvent }: { onEvent?: (e: string) => void }) {
  const [view, setView] = useState<View>('main');
  const [checked, setChecked] = useState(false);
  const [checking, setChecking] = useState(false);
  const [installed, setInstalled] = useState<string[]>([]);
  const [installing, setInstalling] = useState(false);
  const [restartPending, setRestartPending] = useState(false);
  const [restarted, setRestarted] = useState(false);
  const emit = (e: string) => onEvent?.(e);

  const check = () => {
    setChecking(true);
    emit('wu:check');
    window.setTimeout(() => {
      setChecking(false);
      setChecked(true);
    }, 1200);
  };
  const install = () => {
    setInstalling(true);
    emit('wu:install');
    window.setTimeout(() => {
      setInstalling(false);
      setInstalled(PENDING.map((p) => p.id));
      setRestartPending(true);
    }, 1800);
  };
  const go = (v: View) => {
    setView(v);
    if (v !== 'main') emit(`wu:${v}`);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-700 bg-[#11151f] text-sm text-slate-200">
      <div className="flex items-center justify-between gap-2 border-b border-slate-700 bg-[#1b2030] px-3 py-2">
        <div className="flex items-center gap-2">
          <Icon name="RefreshCw" className="h-4 w-4 text-cyan-300" />
          <span className="font-semibold">Settings › Windows Update</span>
          <SimBadge />
        </div>
        {view !== 'main' && <Button size="sm" variant="ghost" icon="ArrowLeft" onClick={() => setView('main')}>Back</Button>}
      </div>
      <div className="p-4">
        {view === 'main' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-700 bg-slate-900/60 p-4">
              <div>
                <div className="text-base font-semibold text-white">
                  {restarted ? "You're up to date" : restartPending ? 'Restart required' : checked ? 'Updates available' : 'Not checked yet today'}
                </div>
                <div className="text-xs text-slate-400">
                  {restarted ? 'All updates are installed. 🎉' : restartPending ? 'A restart is needed to finish installing. Save your work first!' : checked ? `${PENDING.length} updates are waiting` : 'Last checked: 6 months ago ("Remind me later" was always clicked)'}
                </div>
              </div>
              {!checked && <Button size="sm" onClick={check} disabled={checking} icon={checking ? 'Loader2' : 'RefreshCw'}>{checking ? 'Checking...' : 'Check for updates'}</Button>}
              {checked && !restartPending && !restarted && <Button size="sm" onClick={install} disabled={installing} icon={installing ? 'Loader2' : 'Download'}>{installing ? 'Installing...' : 'Download & install all'}</Button>}
              {restartPending && <Button size="sm" variant="success" onClick={() => { setRestartPending(false); setRestarted(true); emit('wu:restart'); }} icon="Power">Restart now</Button>}
            </div>
            {checked && !restarted && (
              <ul className="space-y-2">
                {PENDING.map((p) => (
                  <li key={p.id} className="rounded-lg border border-slate-800 bg-slate-900/40 p-3">
                    <div className="font-medium">{p.name}</div>
                    <div className="text-xs text-slate-400"><span className="text-cyan-300">{p.type}</span> — {p.note}</div>
                    <div className="mt-1 text-xs">{installed.includes(p.id) ? <span className="text-amber-300">Pending restart</span> : <span className="text-slate-500">Ready to install</span>}</div>
                  </li>
                ))}
              </ul>
            )}
            <div className="grid gap-2 sm:grid-cols-2">
              <button type="button" onClick={() => go('history')} className="flex items-center gap-3 rounded-lg border border-slate-700 p-3 text-left hover:bg-slate-800 focus-ring"><Icon name="History" /> <span><b>Update history</b><br /><span className="text-xs text-slate-400">See what installed and what failed</span></span></button>
              <button type="button" onClick={() => go('optional')} className="flex items-center gap-3 rounded-lg border border-slate-700 p-3 text-left hover:bg-slate-800 focus-ring"><Icon name="Cpu" /> <span><b>Optional updates</b><br /><span className="text-xs text-slate-400">Driver updates</span></span></button>
            </div>
            <p className="text-xs text-slate-500">Tip: "Active hours" tell Windows when NOT to restart automatically (e.g. 8AM–6PM).</p>
          </div>
        )}
        {view === 'history' && (
          <div>
            <h4 className="mb-2 font-semibold text-white">Update history</h4>
            <ul className="space-y-2">
              {HISTORY.map((h) => (
                <li key={h.name} className="rounded-lg border border-slate-800 p-3">
                  <div>{h.name}</div>
                  <div className={`text-xs ${h.status.startsWith('Failed') ? 'text-rose-300' : 'text-slate-400'}`}>{h.date} — {h.status}</div>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-slate-400">Here you can see whether an update failed or what was installed right before a problem started. Real Windows also has an "Uninstall updates" option here.</p>
          </div>
        )}
        {view === 'optional' && (
          <div>
            <h4 className="mb-2 font-semibold text-white">Optional updates — Driver updates</h4>
            <ul className="space-y-2">
              {OPTIONAL.map((o) => (
                <li key={o.id} className="rounded-lg border border-slate-800 p-3">
                  <div>{o.name}</div>
                  <div className="text-xs text-slate-400">{o.note}</div>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-amber-200">Microsoft says: "If you have a specific problem, one of these drivers might help. Otherwise, automatic updates will keep your drivers up to date." — Don't install optional drivers just because they are there if there is no problem.</p>
          </div>
        )}
      </div>
    </div>
  );
}
