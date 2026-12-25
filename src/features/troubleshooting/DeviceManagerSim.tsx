import { useMemo, useState } from 'react';
import type { DeviceScenarioId } from '../../types';
import { Icon } from '../../components/Icon';
import { Button, SimBadge } from '../../components/ui';

type Status = 'ok' | 'warning' | 'disabled' | 'unknown' | 'removed';
type Action = 'update' | 'rollback' | 'disable' | 'enable' | 'uninstall';

interface Device {
  id: string;
  category: string;
  name: string;
  status: Status;
  code?: string;
  driver: { provider: string; date: string; version: string };
  rollback?: { date: string; version: string };
  /** scenario logic: what happens on each action */
  fixKey?: string; // event key, e.g. 'wifi'
  fixAction?: Action;
  fixedTo?: Partial<Device>;
}

const CATS = ['Audio inputs and outputs', 'Bluetooth', 'Cameras', 'Disk drives', 'Display adapters', 'Keyboards', 'Mice and other pointing devices', 'Network adapters', 'Other devices', 'Printers', 'Processors', 'Sound, video and game controllers', 'Universal Serial Bus controllers'];

const BASE: Device[] = [
  { id: 'cpu', category: 'Processors', name: 'Intel(R) Core(TM) i5-1135G7 @ 2.40GHz', status: 'ok', driver: { provider: 'Microsoft', date: '6/21/2006', version: '10.0.22621.1' } },
  { id: 'ssd', category: 'Disk drives', name: 'Samsung SSD 980 500GB', status: 'ok', driver: { provider: 'Microsoft', date: '6/21/2006', version: '10.0.22621.2' } },
  { id: 'gpu', category: 'Display adapters', name: 'Intel(R) Iris(R) Xe Graphics', status: 'ok', driver: { provider: 'Intel Corporation', date: '9/14/2026', version: '31.0.101.5590' } },
  { id: 'kbd', category: 'Keyboards', name: 'HID Keyboard Device', status: 'ok', driver: { provider: 'Microsoft', date: '6/21/2006', version: '10.0.22621.1' } },
  { id: 'mouse', category: 'Mice and other pointing devices', name: 'HID-compliant mouse', status: 'ok', driver: { provider: 'Microsoft', date: '6/21/2006', version: '10.0.22621.1' } },
  { id: 'usb', category: 'Universal Serial Bus controllers', name: 'USB Root Hub (USB 3.0)', status: 'ok', driver: { provider: 'Microsoft', date: '6/21/2006', version: '10.0.22621.3' } },
  { id: 'eth', category: 'Network adapters', name: 'Realtek PCIe GbE Family Controller', status: 'ok', driver: { provider: 'Realtek', date: '3/2/2026', version: '10.68.815.2026' } },
  { id: 'speakers', category: 'Audio inputs and outputs', name: 'Speakers (Realtek(R) Audio)', status: 'ok', driver: { provider: 'Microsoft', date: '6/21/2006', version: '10.0.22621.1' } },
  { id: 'audio', category: 'Sound, video and game controllers', name: 'Realtek(R) Audio', status: 'ok', driver: { provider: 'Realtek Semiconductor Corp.', date: '5/10/2026', version: '6.0.9600.1' } },
  { id: 'wifi', category: 'Network adapters', name: 'Intel(R) Wi-Fi 6 AX201 160MHz', status: 'ok', driver: { provider: 'Intel', date: '8/2/2026', version: '23.60.1.2' } },
];

const SCENARIOS: Record<DeviceScenarioId, () => Device[]> = {
  'lesson-basic': () => [
    ...BASE,
    { id: 'bt', category: 'Bluetooth', name: 'Intel(R) Wireless Bluetooth(R)', status: 'warning', code: 'This device cannot start. (Code 10)', driver: { provider: 'Intel Corporation', date: '1/5/2020', version: '21.60.0.4' }, fixKey: 'bt', fixAction: 'update', fixedTo: { status: 'ok', code: undefined, driver: { provider: 'Intel Corporation', date: '10/1/2026', version: '23.60.0.1' } } },
    { id: 'cam', category: 'Cameras', name: 'Integrated Webcam', status: 'disabled', code: 'This device is disabled. (Code 22)', driver: { provider: 'Microsoft', date: '6/21/2006', version: '10.0.22621.1' }, fixKey: 'cam', fixAction: 'enable', fixedTo: { status: 'ok', code: undefined } },
    { id: 'unk', category: 'Other devices', name: 'Unknown device', status: 'unknown', code: 'The drivers for this device are not installed. (Code 28)', driver: { provider: 'Unknown', date: 'Not available', version: 'Not available' }, fixKey: 'unk', fixAction: 'update', fixedTo: { status: 'ok', code: undefined, category: 'Universal Serial Bus controllers', name: 'Fingerprint Reader (Synaptics)', driver: { provider: 'Synaptics', date: '7/7/2026', version: '6.0.40.1' } } },
  ],
  'wifi-driver': () => [
    ...BASE.filter((d) => d.id !== 'wifi'),
    { id: 'wifi', category: 'Network adapters', name: 'Intel(R) Wi-Fi 6 AX201 160MHz', status: 'warning', code: 'This device cannot start. (Code 10)\n{Operation Failed} The requested operation was unsuccessful.', driver: { provider: 'Intel', date: '2/11/2019', version: '21.10.0.6' }, fixKey: 'wifi', fixAction: 'update', fixedTo: { status: 'ok', code: undefined, driver: { provider: 'Intel', date: '11/20/2026', version: '23.80.0.4' } } },
  ],
  'audio-missing': () => [
    ...BASE.filter((d) => d.id !== 'audio' && d.id !== 'speakers'),
    { id: 'audio', category: 'Other devices', name: 'Multimedia Audio Controller', status: 'unknown', code: 'The drivers for this device are not installed. (Code 28)\nThere are no compatible drivers for this device.', driver: { provider: 'Unknown', date: 'Not available', version: 'Not available' }, fixKey: 'audio', fixAction: 'update', fixedTo: { status: 'ok', code: undefined, category: 'Sound, video and game controllers', name: 'Realtek(R) Audio', driver: { provider: 'Realtek Semiconductor Corp.', date: '5/10/2026', version: '6.0.9600.1' } } },
  ],
  'printer-rollback': () => [
    ...BASE,
    { id: 'printer', category: 'Printers', name: 'HP LaserJet Pro M404 (USB)', status: 'warning', code: 'This device cannot start. (Code 10)\nPrinter driver is unavailable.', driver: { provider: 'HP Inc.', date: '12/15/2026 (yesterday)', version: '2.4.0' }, rollback: { date: '4/2/2026', version: '2.3.1' }, fixKey: 'printer', fixAction: 'rollback', fixedTo: { status: 'ok', code: undefined, driver: { provider: 'HP Inc.', date: '4/2/2026', version: '2.3.1' }, rollback: undefined } },
  ],
  free: () => SCENARIOS['lesson-basic'](),
};

const STATUS_ICON: Record<Status, { icon: string; cls: string; label: string } | null> = {
  ok: null,
  warning: { icon: 'AlertTriangle', cls: 'text-amber-400', label: 'has a problem' },
  unknown: { icon: 'AlertTriangle', cls: 'text-amber-400', label: 'no driver' },
  disabled: { icon: 'ArrowDown', cls: 'text-slate-300', label: 'disabled' },
  removed: null,
};

export function DeviceManagerSim({ scenario, onEvent }: { scenario: DeviceScenarioId; onEvent?: (e: string) => void }) {
  const lessonMode = scenario === 'lesson-basic' || scenario === 'free';
  const [devices, setDevices] = useState<Device[]>(() => SCENARIOS[scenario]());
  const [open, setOpen] = useState<Record<string, boolean>>(() => Object.fromEntries(devices.filter((d) => d.status !== 'ok').map((d) => [d.category, false])));
  const [selected, setSelected] = useState<string | null>(null);
  const [tab, setTab] = useState<'general' | 'driver'>('general');
  const [msg, setMsg] = useState<{ tone: 'ok' | 'warn' | 'info'; text: string } | null>(null);
  const [disabledFrom, setDisabledFrom] = useState<Record<string, Device>>({});
  const emit = (e: string) => onEvent?.(e);

  const cats = useMemo(() => CATS.filter((c) => devices.some((d) => d.category === c && d.status !== 'removed')), [devices]);
  const sel = devices.find((d) => d.id === selected);

  const patch = (id: string, p: Partial<Device>) => setDevices((ds) => ds.map((d) => (d.id === id ? { ...d, ...p } : d)));

  const openDevice = (d: Device) => {
    setSelected(d.id);
    setTab('general');
    setMsg(null);
    if (d.status !== 'ok') emit('dm:open-problem');
  };

  const act = (d: Device, action: Action) => {
    const isTarget = !!d.fixKey;
    // correct action
    if (isTarget && d.status !== 'ok' && d.fixAction === action && (action === 'enable' || d.status !== 'disabled')) {
      patch(d.id, d.fixedTo ?? { status: 'ok' });
      setMsg({ tone: 'ok', text: action === 'update' ? (d.status === 'unknown' ? 'Windows found and installed the driver for this device. ✔ The device works now!' : 'Windows has successfully updated your drivers. ✔ "This device is working properly."') : action === 'rollback' ? `Rolled back the driver to version ${d.rollback?.version}. ✔ "This device is working properly."` : 'The device was enabled. ✔ "This device is working properly."' });
      emit(`fix:${d.fixKey}`);
      return;
    }
    switch (action) {
      case 'update':
        if (d.status === 'disabled') {
          setMsg({ tone: 'info', text: 'The device is disabled. Enable it first before updating.' });
          return;
        }
        if (isTarget && d.fixAction === 'rollback') {
          setMsg({ tone: 'warn', text: '"The best drivers for your device are already installed." — But it still does not work. Hmm, when did the problem start?' });
          emit(`wrong:${d.fixKey}:update`);
        } else {
          setMsg({ tone: 'info', text: '"The best drivers for your device are already installed." Nothing changed.' });
          if (!lessonMode && !isTarget) emit('wrong:other');
        }
        return;
      case 'rollback':
        if (!d.rollback) {
          setMsg({ tone: 'warn', text: 'Roll Back Driver is not available — there is no saved previous driver for this device.' });
          if (isTarget) emit(`wrong:${d.fixKey}:rollback`);
          else if (!lessonMode) emit('wrong:other');
          return;
        }
        patch(d.id, { driver: { ...d.driver, version: d.rollback.version, date: d.rollback.date }, rollback: undefined });
        setMsg({ tone: 'info', text: `Rolled back to ${d.rollback.version}.` });
        return;
      case 'disable':
        setDisabledFrom((m) => ({ ...m, [d.id]: d }));
        patch(d.id, { status: 'disabled', code: 'This device is disabled. (Code 22)' });
        setMsg({ tone: 'warn', text: `Disabled "${d.name}". It will not work until it is enabled again.` });
        if (isTarget) emit(`wrong:${d.fixKey}:disable`);
        else if (!lessonMode) emit('wrong:other');
        return;
      case 'enable': {
        const prev = disabledFrom[d.id];
        patch(d.id, prev ? { status: prev.status, code: prev.code } : { status: 'ok', code: undefined });
        setMsg({ tone: 'info', text: `Re-enabled "${d.name}".` });
        return;
      }
      case 'uninstall':
        patch(d.id, { status: 'removed' });
        setSelected(null);
        setMsg({ tone: 'info', text: `Uninstalled "${d.name}". Click "Scan for hardware changes" so Windows detects the device again.` });
        if (isTarget) emit(`wrong:${d.fixKey}:uninstall`);
        else if (!lessonMode) emit('wrong:other');
        return;
    }
  };

  const scan = () => {
    emit('dm:scan');
    const removed = devices.filter((d) => d.status === 'removed');
    if (!removed.length) {
      setMsg({ tone: 'info', text: 'Scan complete — no new hardware changes were found.' });
      return;
    }
    const fresh = SCENARIOS[scenario]();
    setDevices((ds) => ds.map((d) => (d.status === 'removed' ? fresh.find((f) => f.id === d.id) ?? { ...d, status: 'ok' } : d)));
    setMsg({ tone: 'info', text: `Detected ${removed.map((r) => `"${r.name}"`).join(', ')} again, and Windows reinstalled the driver from the driver store (the same driver as before).` });
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-700 bg-[#11151f] text-sm text-slate-200">
      <div className="flex items-center justify-between gap-2 border-b border-slate-700 bg-[#1b2030] px-3 py-2">
        <div className="flex items-center gap-2">
          <Icon name="Cpu" className="h-4 w-4 text-cyan-300" />
          <span className="font-semibold">Device Manager</span>
          <SimBadge />
        </div>
        <Button size="sm" variant="secondary" icon="Search" onClick={scan}>Scan for hardware changes</Button>
      </div>
      {msg && (
        <div className={`m-2 whitespace-pre-line rounded-lg border p-2 text-xs ${msg.tone === 'ok' ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200' : msg.tone === 'warn' ? 'border-amber-500/40 bg-amber-500/10 text-amber-200' : 'border-sky-500/40 bg-sky-500/10 text-sky-200'}`} role="status">
          {msg.text}
        </div>
      )}
      <div className="grid lg:grid-cols-[1fr_300px]">
        <ul className="max-h-96 overflow-auto p-2" aria-label="Device categories">
          <li className="mb-1 flex items-center gap-2 px-1 text-xs text-slate-400"><Icon name="Laptop" className="h-4 w-4" /> DESKTOP-BYNHN01</li>
          {cats.map((c) => {
            const ds = devices.filter((d) => d.category === c && d.status !== 'removed');
            const hasIssue = ds.some((d) => d.status !== 'ok');
            const isOpen = open[c] ?? false;
            return (
              <li key={c} className="pl-3">
                <button type="button" aria-expanded={isOpen} onClick={() => setOpen((o) => ({ ...o, [c]: !isOpen }))} className="flex w-full items-center gap-1.5 rounded px-1 py-1 text-left hover:bg-slate-800 focus-ring">
                  <Icon name="ChevronRight" className={`h-3.5 w-3.5 transition ${isOpen ? 'rotate-90' : ''}`} />
                  <span>{c}</span>
                  {hasIssue && !isOpen && <Icon name="AlertTriangle" className="h-3.5 w-3.5 text-amber-400" />}
                </button>
                {isOpen && (
                  <ul className="pl-6">
                    {ds.map((d) => {
                      const si = STATUS_ICON[d.status];
                      return (
                        <li key={d.id}>
                          <button type="button" onClick={() => openDevice(d)} className={`flex w-full items-center gap-2 rounded px-1 py-1 text-left text-xs hover:bg-slate-800 focus-ring ${selected === d.id ? 'bg-violet-500/20' : ''}`}>
                            {si ? <Icon name={si.icon} className={`h-3.5 w-3.5 ${si.cls}`} /> : <span className="h-3.5 w-3.5" />}
                            <span>{d.name}</span>
                            {si && <span className="sr-only">({si.label})</span>}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
        <div className="border-t border-slate-700 p-3 lg:border-l lg:border-t-0">
          {sel && sel.status !== 'removed' ? (
            <div className="text-xs">
              <div className="mb-2 font-semibold text-white">{sel.name} — Properties</div>
              <div className="mb-3 flex gap-1" role="tablist">
                {(['general', 'driver'] as const).map((t) => (
                  <button key={t} role="tab" aria-selected={tab === t} type="button" onClick={() => { setTab(t); if (t === 'driver') emit('dm:tab:driver'); }} className={`rounded px-2 py-1 font-semibold focus-ring ${tab === t ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'}`}>
                    {t === 'general' ? 'General' : 'Driver'}
                  </button>
                ))}
              </div>
              {tab === 'general' ? (
                <div className="space-y-2">
                  <div><span className="text-slate-500">Device type:</span> {sel.category}</div>
                  <div className="text-slate-500">Device status:</div>
                  <div className={`whitespace-pre-line rounded border p-2 ${sel.status === 'ok' ? 'border-slate-700' : 'border-amber-500/40 bg-amber-500/5 text-amber-100'}`}>
                    {sel.status === 'ok' ? 'This device is working properly.' : sel.code}
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <dl className="space-y-1">
                    <div><dt className="inline text-slate-500">Driver Provider: </dt><dd className="inline">{sel.driver.provider}</dd></div>
                    <div><dt className="inline text-slate-500">Driver Date: </dt><dd className="inline">{sel.driver.date}</dd></div>
                    <div><dt className="inline text-slate-500">Driver Version: </dt><dd className="inline">{sel.driver.version}</dd></div>
                  </dl>
                  <div className="grid gap-1.5 pt-1">
                    <Button size="sm" variant="secondary" onClick={() => act(sel, 'update')}>Update Driver</Button>
                    <Button size="sm" variant="secondary" onClick={() => act(sel, 'rollback')} aria-disabled={!sel.rollback}>Roll Back Driver{!sel.rollback ? ' (n/a)' : ''}</Button>
                    {sel.status === 'disabled' ? (
                      <Button size="sm" variant="secondary" onClick={() => act(sel, 'enable')}>Enable Device</Button>
                    ) : (
                      <Button size="sm" variant="secondary" onClick={() => act(sel, 'disable')}>Disable Device</Button>
                    )}
                    <Button size="sm" variant="secondary" onClick={() => act(sel, 'uninstall')}>Uninstall Device</Button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-slate-400">Open a category and click a device to see its Properties (status and driver). <span className="text-amber-300">⚠</span> means it has a problem; <b>↓</b> means it is disabled.</p>
          )}
        </div>
      </div>
    </div>
  );
}
