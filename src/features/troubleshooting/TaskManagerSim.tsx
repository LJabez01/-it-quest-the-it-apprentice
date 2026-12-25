import { useEffect, useMemo, useRef, useState } from 'react';
import type { TaskManagerScenarioId } from '../../types';
import { Icon } from '../../components/Icon';
import { Button, ConfirmDialog, SimBadge } from '../../components/ui';

interface Proc {
  id: string;
  name: string;
  kind: 'Apps' | 'Background processes' | 'Windows processes';
  cpu: number;
  mem: number; // MB
  disk: number; // % contribution
  net: number; // Mbps
  publisher: string;
  path: string;
  description: string;
  critical?: boolean;
  leak?: number; // MB added per tick
}
interface StartupApp {
  id: string;
  name: string;
  publisher: string;
  impact: 'High' | 'Medium' | 'Low';
  enabled: boolean;
  essential?: boolean;
}
interface Scenario {
  totalMem: number;
  storage: 'SSD' | 'HDD';
  processes: Proc[];
  startup: StartupApp[];
  highNonEssential?: string[];
}

const SYS = (extra: Partial<Proc> = {}): Proc[] => [
  { id: 'explorer', name: 'Windows Explorer', kind: 'Windows processes', cpu: 0.6, mem: 95, disk: 0.2, net: 0, publisher: 'Microsoft Corporation', path: 'C:\\Windows\\explorer.exe', description: 'The Windows taskbar, Start menu, and desktop.', ...extra },
  { id: 'dwm', name: 'Desktop Window Manager', kind: 'Windows processes', cpu: 1.6, mem: 120, disk: 0, net: 0, publisher: 'Microsoft Corporation', path: 'C:\\Windows\\System32\\dwm.exe', description: 'Draws all the windows on the screen.', critical: true },
  { id: 'system', name: 'System', kind: 'Windows processes', cpu: 0.5, mem: 4, disk: 0.3, net: 0, publisher: 'Microsoft Corporation', path: 'ntoskrnl.exe', description: 'The Windows kernel itself.', critical: true },
  { id: 'csrss', name: 'Client Server Runtime Process', kind: 'Windows processes', cpu: 0.1, mem: 6, disk: 0, net: 0, publisher: 'Microsoft Corporation', path: 'C:\\Windows\\System32\\csrss.exe', description: 'A critical Windows process.', critical: true },
  { id: 'svchost', name: 'Service Host: Local System (svchost.exe)', kind: 'Windows processes', cpu: 0.4, mem: 62, disk: 0.2, net: 0.1, publisher: 'Microsoft Corporation', path: 'C:\\Windows\\System32\\svchost.exe', description: 'Host process for Windows services (the real Microsoft process in System32).', critical: true },
  { id: 'antivirus', name: 'Antimalware Service Executable', kind: 'Background processes', cpu: 0.8, mem: 210, disk: 0.5, net: 0, publisher: 'Microsoft Corporation', path: 'C:\\ProgramData\\Microsoft\\Windows Defender\\MsMpEng.exe', description: 'Windows Security / Defender antivirus.' },
];

const app = (id: string, name: string, cpu: number, mem: number, disk = 0.1, net = 0, publisher = 'Microsoft Corporation', extra: Partial<Proc> = {}): Proc => ({
  id, name, kind: 'Apps', cpu, mem, disk, net, publisher, path: `C:\\Program Files\\${name}\\${id}.exe`, description: name, ...extra,
});

const SCENARIOS: Record<TaskManagerScenarioId, () => Scenario> = {
  'lesson-basic': () => ({
    totalMem: 8192,
    storage: 'SSD',
    processes: [
      app('chrome', 'Google Chrome (14 tabs)', 6.2, 1450, 0.4, 1.2, 'Google LLC'),
      app('excel', 'Microsoft Excel', 2.1, 380),
      app('outlook', 'Microsoft Outlook', 1.4, 290, 0.2, 0.3),
      app('spotify', 'Spotify', 1.0, 210, 0.1, 0.8, 'Spotify AB'),
      { ...app('onedrive', 'Microsoft OneDrive', 0.3, 75, 0.4, 0.6), kind: 'Background processes' },
      ...SYS(),
    ],
    startup: [
      { id: 'onedrive', name: 'Microsoft OneDrive', publisher: 'Microsoft Corporation', impact: 'Medium', enabled: true },
      { id: 'spotify', name: 'Spotify', publisher: 'Spotify AB', impact: 'High', enabled: true },
      { id: 'teams', name: 'Microsoft Teams', publisher: 'Microsoft Corporation', impact: 'High', enabled: true },
      { id: 'audio', name: 'Realtek HD Audio Manager', publisher: 'Realtek Semiconductor', impact: 'Low', enabled: true, essential: true },
      { id: 'antivirus', name: 'Windows Security notification icon', publisher: 'Microsoft Corporation', impact: 'Low', enabled: true, essential: true },
    ],
  }),
  'memory-hog': () => ({
    totalMem: 8192,
    storage: 'SSD',
    processes: [
      { ...app('synchelper', 'SyncHelper Photo Sync', 9.5, 6050, 2.5, 3.1, 'SyncHelper Ltd.'), kind: 'Background processes', leak: 35, description: 'Newly installed photo sync app (this morning).' },
      app('outlook', 'Microsoft Outlook', 1.4, 290, 0.2, 0.3),
      app('excel', 'Microsoft Excel', 2.0, 410),
      ...SYS(),
    ],
    startup: [
      { id: 'synchelper', name: 'SyncHelper Photo Sync', publisher: 'SyncHelper Ltd.', impact: 'High', enabled: true },
      { id: 'antivirus', name: 'Windows Security notification icon', publisher: 'Microsoft Corporation', impact: 'Low', enabled: true, essential: true },
    ],
  }),
  'disk-startup': () => ({
    totalMem: 8192,
    storage: 'HDD',
    processes: [
      { ...app('cloudphotos', 'CloudPhotos Uploader', 3.1, 240, 34, 4.5, 'CloudPhotos Inc.'), kind: 'Background processes' },
      app('gamelauncher', 'GameZone Launcher', 5.8, 520, 27, 2.2, 'GameZone Entertainment'),
      { ...app('tunebox', 'TuneBox Music', 1.2, 180, 12, 0.9, 'TuneBox Media'), kind: 'Background processes' },
      app('outlook', 'Microsoft Outlook', 1.1, 260, 4, 0.2),
      ...SYS({ disk: 9 }),
    ],
    startup: [
      { id: 'gamelauncher', name: 'GameZone Launcher', publisher: 'GameZone Entertainment', impact: 'High', enabled: true },
      { id: 'cloudphotos', name: 'CloudPhotos Uploader', publisher: 'CloudPhotos Inc.', impact: 'High', enabled: true },
      { id: 'tunebox', name: 'TuneBox Music', publisher: 'TuneBox Media', impact: 'High', enabled: true },
      { id: 'onedrive', name: 'Microsoft OneDrive', publisher: 'Microsoft Corporation', impact: 'Medium', enabled: true },
      { id: 'audio', name: 'Realtek HD Audio Manager', publisher: 'Realtek Semiconductor', impact: 'Low', enabled: true, essential: true },
      { id: 'antivirus', name: 'Windows Security notification icon', publisher: 'Microsoft Corporation', impact: 'Low', enabled: true, essential: true },
    ],
    highNonEssential: ['gamelauncher', 'cloudphotos', 'tunebox'],
  }),
  'final-slow-pc': () => ({
    totalMem: 16384,
    storage: 'SSD',
    processes: [
      { id: 'svch0st', name: 'svch0st.exe', kind: 'Background processes', cpu: 87.5, mem: 640, disk: 1.2, net: 2.8, publisher: '(Unknown publisher)', path: 'C:\\Users\\pgomez\\AppData\\Local\\Temp\\svch0st.exe', description: 'No description. The file is not signed.' },
      app('outlook', 'Microsoft Outlook', 1.3, 310, 0.2, 0.3),
      app('excel', 'Microsoft Excel', 1.8, 450),
      { ...app('pdfupd', 'FreePDF Converter Updater', 0.6, 85, 0.3, 0.4, 'FreePDF Tools'), kind: 'Background processes' },
      ...SYS(),
    ],
    startup: [
      { id: 'svch0st', name: 'System Helper', publisher: '(Unknown publisher)', impact: 'High', enabled: true },
      { id: 'pdfupd', name: 'FreePDF Converter Updater', publisher: 'FreePDF Tools', impact: 'Medium', enabled: true },
      { id: 'antivirus', name: 'Windows Security notification icon', publisher: 'Microsoft Corporation', impact: 'Low', enabled: true, essential: true },
    ],
  }),
  free: () => SCENARIOS['lesson-basic'](),
};

type Tab = 'processes' | 'performance' | 'startup';
type SortKey = 'name' | 'cpu' | 'memory' | 'disk' | 'network';

function jitter(v: number, pct = 0.15) {
  return Math.max(0, v * (1 + (Math.random() * 2 - 1) * pct));
}

function Spark({ data, color }: { data: number[]; color: string }) {
  const w = 160;
  const h = 44;
  const pts = data.map((v, i) => `${(i / Math.max(1, data.length - 1)) * w},${h - (Math.min(100, v) / 100) * h}`).join(' ');
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-11 w-full" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={`0,${h} ${pts} ${w},${h}`} fill={color} fillOpacity="0.15" stroke="none" />
      <polyline points={pts} fill="none" stroke={color} strokeWidth="2" />
    </svg>
  );
}

export function TaskManagerSim({ scenario, onEvent }: { scenario: TaskManagerScenarioId; onEvent?: (e: string) => void }) {
  const init = useMemo(() => SCENARIOS[scenario](), [scenario]);
  const [procs, setProcs] = useState<Proc[]>(init.processes);
  const [startup, setStartup] = useState<StartupApp[]>(init.startup);
  const [tab, setTab] = useState<Tab>('processes');
  const [sort, setSort] = useState<SortKey>('name');
  const [selected, setSelected] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const [msg, setMsg] = useState<{ tone: 'ok' | 'warn'; text: string } | null>(null);
  const [confirmCritical, setConfirmCritical] = useState<Proc | null>(null);
  const hist = useRef<{ cpu: number[]; mem: number[]; disk: number[]; net: number[] }>({ cpu: [], mem: [], disk: [], net: [] });
  const emit = (e: string) => onEvent?.(e);

  useEffect(() => {
    const t = window.setInterval(() => {
      setTick((x) => x + 1);
      setProcs((ps) => ps.map((p) => (p.leak ? { ...p, mem: Math.min(p.mem + p.leak, init.totalMem * 0.88) } : p)));
    }, 1500);
    return () => window.clearInterval(t);
  }, [init.totalMem]);

  const live = useMemo(() => procs.map((p) => ({ ...p, cpu: jitter(p.cpu), disk: jitter(p.disk), net: jitter(p.net, 0.3), mem: jitter(p.mem, 0.01) })), [procs, tick]);
  const totals = useMemo(() => {
    const cpu = Math.min(100, live.reduce((a, p) => a + p.cpu, 0) + 2);
    const memMB = live.reduce((a, p) => a + p.mem, 0) + 900; // + OS baseline
    const mem = Math.min(99, (memMB / init.totalMem) * 100);
    const disk = Math.min(100, live.reduce((a, p) => a + p.disk, 0));
    const net = live.reduce((a, p) => a + p.net, 0);
    return { cpu, mem, memMB, disk, net };
  }, [live, init.totalMem]);

  useEffect(() => {
    const h = hist.current;
    const push = (arr: number[], v: number) => {
      arr.push(v);
      if (arr.length > 30) arr.shift();
    };
    push(h.cpu, totals.cpu);
    push(h.mem, totals.mem);
    push(h.disk, totals.disk);
    push(h.net, Math.min(100, totals.net * 5));
  }, [totals]);

  const sorted = useMemo(() => {
    const arr = [...live];
    const key: Record<SortKey, (p: Proc) => number | string> = { name: (p) => p.name, cpu: (p) => p.cpu, memory: (p) => p.mem, disk: (p) => p.disk, network: (p) => p.net };
    arr.sort((a, b) => {
      if (sort === 'name') {
        if (a.kind !== b.kind) return a.kind.localeCompare(b.kind);
        return a.name.localeCompare(b.name);
      }
      return (key[sort](b) as number) - (key[sort](a) as number);
    });
    return arr;
  }, [live, sort]);

  const doSort = (k: SortKey) => {
    setSort(k);
    if (k !== 'name') emit(`tm:sort:${k}`);
  };
  const openTab = (t: Tab) => {
    setTab(t);
    emit(`tm:tab:${t}`);
  };
  const select = (id: string) => {
    setSelected(id);
    emit(`tm:select:${id}`);
  };

  const endTask = (p: Proc, force = false) => {
    if (p.critical && !force) {
      setConfirmCritical(p);
      return;
    }
    if (p.critical) {
      setMsg({ tone: 'warn', text: `⚠️ In real Windows, ending "${p.name}" can crash or restart the whole PC (unsaved work may be lost). In the simulation, we did not go through with it.` });
      emit(`end-task:${p.id}`);
      setConfirmCritical(null);
      return;
    }
    if (p.id === 'explorer') {
      setMsg({ tone: 'warn', text: 'The taskbar and desktop disappeared for a moment! The simulation restarted Windows Explorer. (On a real PC, you can restart it with File > Run new task > explorer.exe.)' });
      emit('end-task:explorer');
      return;
    }
    setProcs((ps) => ps.filter((x) => x.id !== p.id));
    setSelected(null);
    setMsg({ tone: 'ok', text: `Ended "${p.name}". Check whether the usage went down.` });
    emit(`end-task:${p.id}`);
  };

  const toggleStartup = (s: StartupApp) => {
    const next = startup.map((x) => (x.id === s.id ? { ...x, enabled: !x.enabled } : x));
    setStartup(next);
    if (s.enabled) {
      emit(`disable-startup:${s.id}`);
      setMsg({ tone: s.essential ? 'warn' : 'ok', text: s.essential ? `Disabled "${s.name}". Hmm — did it really need to be disabled? It matters to the system.` : `Disabled "${s.name}" at startup. This takes effect on the next boot (it was not uninstalled).` });
      if (init.highNonEssential && init.highNonEssential.every((id) => !next.find((x) => x.id === id)?.enabled)) emit('startup-high-disabled:all');
    } else {
      emit(`enable-startup:${s.id}`);
    }
  };

  const bootTime = Math.round(
    (init.storage === 'HDD' ? 70 : 25) + startup.filter((s) => s.enabled).reduce((a, s) => a + (s.impact === 'High' ? (init.storage === 'HDD' ? 75 : 20) : s.impact === 'Medium' ? 20 : 4), 0),
  );
  const sel = live.find((p) => p.id === selected);
  const heat = (v: number, hi: number) => (v >= hi ? 'bg-amber-500/25 text-amber-100' : v >= hi / 3 ? 'bg-amber-500/10' : '');

  const header = (k: SortKey, label: string, val: string) => (
    <th scope="col" className="px-2 py-2 text-right font-medium">
      <button type="button" onClick={() => doSort(k)} className={`w-full rounded px-1 text-right hover:bg-slate-700/50 focus-ring ${sort === k ? 'text-cyan-300' : ''}`} aria-label={`Sort by ${label}`}>
        <div className="text-base font-semibold">{val}</div>
        <div className="text-[11px]">{label} {sort === k ? '▼' : ''}</div>
      </button>
    </th>
  );

  return (
    <div className="overflow-hidden rounded-xl border border-slate-700 bg-[#11151f] text-sm text-slate-200">
      <div className="flex items-center justify-between gap-2 border-b border-slate-700 bg-[#1b2030] px-3 py-2">
        <div className="flex items-center gap-2">
          <Icon name="Activity" className="h-4 w-4 text-cyan-300" />
          <span className="font-semibold">Task Manager</span>
          <SimBadge />
        </div>
        <span className="hidden text-xs text-slate-500 sm:inline">Simulated data — this is not your real PC</span>
      </div>
      <div className="flex flex-wrap gap-1 border-b border-slate-700 px-2 pt-2" role="tablist">
        {(['processes', 'performance', 'startup'] as Tab[]).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} type="button" onClick={() => openTab(t)} className={`rounded-t-lg px-3 py-1.5 text-xs font-semibold focus-ring ${tab === t ? 'bg-[#11151f] text-white ring-1 ring-slate-700' : 'text-slate-400 hover:text-white'}`}>
            {t === 'processes' ? 'Processes' : t === 'performance' ? 'Performance' : 'Startup apps'}
          </button>
        ))}
      </div>

      {msg && (
        <div className={`m-2 rounded-lg border p-2 text-xs ${msg.tone === 'ok' ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200' : 'border-amber-500/40 bg-amber-500/10 text-amber-200'}`} role="status">
          {msg.text}
        </div>
      )}

      {tab === 'processes' && (
        <div className="grid gap-0 lg:grid-cols-[1fr_260px]">
          <div className="max-h-80 overflow-auto">
            <table className="w-full min-w-[560px] text-xs">
              <thead className="sticky top-0 bg-[#161b28] text-slate-400">
                <tr>
                  <th scope="col" className="px-2 py-2 text-left">
                    <button type="button" onClick={() => doSort('name')} className="rounded px-1 font-medium hover:bg-slate-700/50 focus-ring">Name</button>
                  </th>
                  {header('cpu', 'CPU', `${Math.round(totals.cpu)}%`)}
                  {header('memory', 'Memory', `${Math.round(totals.mem)}%`)}
                  {header('disk', 'Disk', `${Math.round(totals.disk)}%`)}
                  {header('network', 'Network', `${Math.round(totals.net * 10) / 10} Mbps`)}
                </tr>
              </thead>
              <tbody>
                {sorted.map((p) => (
                  <tr key={p.id} className={`cursor-pointer border-t border-slate-800 ${selected === p.id ? 'bg-violet-500/20' : 'hover:bg-slate-800/60'}`} onClick={() => select(p.id)}>
                    <td className="px-2 py-1.5">
                      <button type="button" className="flex items-center gap-2 text-left focus-ring" onClick={(e) => { e.stopPropagation(); select(p.id); }} aria-label={`Select ${p.name}`}>
                        <span className={`h-2 w-2 shrink-0 rounded-full ${p.kind === 'Apps' ? 'bg-cyan-400' : p.kind === 'Background processes' ? 'bg-violet-400' : 'bg-slate-500'}`} aria-hidden="true" />
                        <span>{p.name}</span>
                      </button>
                      <div className="pl-4 text-[10px] text-slate-500">{p.kind}</div>
                    </td>
                    <td className={`px-2 text-right ${heat(p.cpu, 50)}`}>{p.cpu.toFixed(1)}%</td>
                    <td className={`px-2 text-right ${heat(p.mem, 2500)}`}>{p.mem >= 1024 ? `${(p.mem / 1024).toFixed(1)} GB` : `${Math.round(p.mem)} MB`}</td>
                    <td className={`px-2 text-right ${heat(p.disk, 20)}`}>{p.disk.toFixed(1)}%</td>
                    <td className="px-2 text-right">{p.net.toFixed(1)} Mbps</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-slate-700 p-3 lg:border-l lg:border-t-0">
            {sel ? (
              <div className="space-y-2 text-xs">
                <div className="text-sm font-semibold text-white">{sel.name}</div>
                <dl className="space-y-1">
                  <div><dt className="inline text-slate-500">Publisher: </dt><dd className={`inline ${sel.publisher.includes('Unknown') ? 'font-semibold text-rose-300' : ''}`}>{sel.publisher}</dd></div>
                  <div><dt className="text-slate-500">Location:</dt><dd className="break-all font-mono text-[11px]">{sel.path}</dd></div>
                  <div><dt className="inline text-slate-500">Description: </dt><dd className="inline">{sel.description}</dd></div>
                  <div><dt className="inline text-slate-500">Type: </dt><dd className="inline">{sel.kind}{sel.critical ? ' (critical)' : ''}</dd></div>
                </dl>
                <Button size="sm" variant="danger" icon="XCircle" onClick={() => endTask(sel)}>End task</Button>
              </div>
            ) : (
              <p className="text-xs text-slate-400">Select a process to see its details (publisher, location) and the <b>End task</b> button. Tip: click the column headers to sort.</p>
            )}
          </div>
        </div>
      )}

      {tab === 'performance' && (
        <div className="grid gap-3 p-3 sm:grid-cols-2">
          {[
            { k: 'cpu', label: 'CPU', val: `${Math.round(totals.cpu)}%`, color: '#22d3ee', data: hist.current.cpu, note: 'Processing load. Always 90%+ = some app is eating the CPU.' },
            { k: 'mem', label: 'Memory', val: `${(totals.memMB / 1024).toFixed(1)} / ${(init.totalMem / 1024).toFixed(0)} GB (${Math.round(totals.mem)}%)`, color: '#a78bfa', data: hist.current.mem, note: '85%+ for a long time = not enough RAM or a memory leak.' },
            { k: 'disk', label: `Disk 0 (${init.storage})`, val: `${Math.round(totals.disk)}%`, color: '#34d399', data: hist.current.disk, note: init.storage === 'HDD' ? 'This is an HDD — it hits 100% quickly when many things read from it at once.' : 'SSD — fast storage.' },
            { k: 'net', label: 'Wi-Fi', val: `${totals.net.toFixed(1)} Mbps`, color: '#f472b6', data: hist.current.net, note: 'High = something is downloading/uploading (sync, updates).' },
          ].map((c) => (
            <div key={c.k} className="rounded-lg border border-slate-700 bg-slate-900/60 p-3">
              <div className="flex items-baseline justify-between">
                <span className="font-semibold">{c.label}</span>
                <span className="text-xs text-slate-300">{c.val}</span>
              </div>
              <Spark data={c.data.length ? c.data : [0]} color={c.color} />
              <p className="mt-1 text-[11px] text-slate-400">{c.note}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'startup' && (
        <div className="p-3">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <span>These apps start automatically when Windows boots.</span>
            <span className="rounded bg-slate-800 px-2 py-1">Estimated boot time: <b className={bootTime > 180 ? 'text-amber-300' : 'text-emerald-300'}>{Math.floor(bootTime / 60)}m {bootTime % 60}s</b></span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-xs">
              <thead className="text-slate-400">
                <tr>
                  <th scope="col" className="px-2 py-2 text-left">Name</th>
                  <th scope="col" className="px-2 py-2 text-left">Publisher</th>
                  <th scope="col" className="px-2 py-2 text-left">Status</th>
                  <th scope="col" className="px-2 py-2 text-left">Startup impact</th>
                  <th scope="col" className="px-2 py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {startup.map((s) => (
                  <tr key={s.id} className="border-t border-slate-800">
                    <td className="px-2 py-2">{s.name}</td>
                    <td className={`px-2 ${s.publisher.includes('Unknown') ? 'text-rose-300' : 'text-slate-400'}`}>{s.publisher}</td>
                    <td className="px-2">{s.enabled ? 'Enabled' : <span className="text-slate-500">Disabled</span>}</td>
                    <td className={`px-2 font-semibold ${s.impact === 'High' ? 'text-amber-300' : s.impact === 'Medium' ? 'text-sky-300' : 'text-slate-400'}`}>{s.impact}</td>
                    <td className="px-2 text-right">
                      <Button size="sm" variant="secondary" onClick={() => toggleStartup(s)}>{s.enabled ? 'Disable' : 'Enable'}</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!confirmCritical}
        title="Windows Task Manager (simulated)"
        danger
        message={<>Do you want to end the system process <b>{confirmCritical?.name}</b>? Ending it can make <b>Windows unusable or shut it down</b>, and unsaved data will be lost.</>}
        confirmLabel="Shut down / End process"
        cancelLabel="Cancel"
        onConfirm={() => confirmCritical && endTask(confirmCritical, true)}
        onCancel={() => setConfirmCritical(null)}
      />
    </div>
  );
}
