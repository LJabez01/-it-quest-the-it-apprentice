import { useMemo, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import type { BuilderGoalId } from '../../types';
import { Icon } from '../../components/Icon';
import { Button, SimBadge } from '../../components/ui';

type DevType = 'pc' | 'switch' | 'router' | 'isp';
interface Dev {
  id: string;
  type: DevType;
  label: string;
  x: number;
  y: number;
  mode?: 'dhcp' | 'static';
  ip?: string;
  gateway?: string;
  dhcpOn?: boolean;
}
interface Link {
  a: string;
  b: string;
}

const ROUTER_IP = '192.168.1.1';
const ICON: Record<DevType, string> = { pc: 'Monitor', switch: 'Server', router: 'Router', isp: 'Globe' };
const TYPE_LABEL: Record<DevType, string> = { pc: 'PC', switch: 'Switch', router: 'Router', isp: 'ISP / Internet' };

function initial(goal: BuilderGoalId): Dev[] {
  if (goal === 'lan-basic')
    return [
      { id: 'pc1', type: 'pc', label: 'PC-1', x: 15, y: 78, mode: 'static', ip: '192.168.1.10', gateway: '' },
      { id: 'pc2', type: 'pc', label: 'PC-2', x: 45, y: 82, mode: 'static', ip: '192.168.1.11', gateway: '' },
      { id: 'pc3', type: 'pc', label: 'PC-3', x: 75, y: 78, mode: 'static', ip: '192.168.1.12', gateway: '' },
    ];
  if (goal === 'internet-office')
    return [
      { id: 'pc1', type: 'pc', label: 'PC-1', x: 15, y: 80, mode: 'dhcp' },
      { id: 'pc2', type: 'pc', label: 'PC-2', x: 45, y: 84, mode: 'dhcp' },
      { id: 'pc3', type: 'pc', label: 'PC-3', x: 75, y: 80, mode: 'dhcp' },
    ];
  return [
    { id: 'pc1', type: 'pc', label: 'PC-1', x: 20, y: 78, mode: 'static', ip: '192.168.1.10', gateway: '' },
    { id: 'pc2', type: 'pc', label: 'PC-2', x: 60, y: 78, mode: 'static', ip: '192.168.1.11', gateway: '' },
  ];
}

const validIp = (s?: string) => !!s && /^(\d{1,3}\.){3}\d{1,3}$/.test(s) && s.split('.').every((n) => Number(n) <= 255);
const net24 = (ip: string) => ip.split('.').slice(0, 3).join('.');

export function NetworkBuilder({ goal = 'free', onEvent }: { goal?: BuilderGoalId; onEvent?: (e: string) => void }) {
  const [devs, setDevs] = useState<Dev[]>(() => initial(goal));
  const [links, setLinks] = useState<Link[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [connectFrom, setConnectFrom] = useState<string | null>(null);
  const [connectMode, setConnectMode] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [pingSrc, setPingSrc] = useState('pc1');
  const [pingDst, setPingDst] = useState('internet');
  const [pingResult, setPingResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [goalReport, setGoalReport] = useState<{ ok: boolean; lines: string[] } | null>(null);
  const [selA, setSelA] = useState('');
  const [selB, setSelB] = useState('');
  const canvas = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: string; moved: boolean } | null>(null);
  const emit = (e: string) => onEvent?.(e);

  const byId = (id: string) => devs.find((d) => d.id === id);
  const neighbors = (id: string) => links.filter((l) => l.a === id || l.b === id).map((l) => (l.a === id ? l.b : l.a));

  /** L2 segment: everything reachable through PCs and switches (does not cross the router/ISP). */
  const segmentOf = (id: string): Set<string> => {
    const seen = new Set<string>([id]);
    const q = [id];
    while (q.length) {
      const cur = q.shift()!;
      const d = byId(cur);
      if (!d || ((d.type === 'router' || d.type === 'isp') && cur !== id)) continue;
      for (const n of neighbors(cur)) {
        const nd = byId(n);
        if (!nd || seen.has(n) || nd.type === 'isp') continue;
        seen.add(n);
        q.push(n);
      }
    }
    return seen;
  };

  /** Effective IP config of a PC (DHCP or static). */
  const effective = useMemo(() => {
    const out: Record<string, { ip: string; gateway: string; note: string }> = {};
    const pcs = devs.filter((d) => d.type === 'pc');
    pcs.forEach((pc, idx) => {
      if (pc.mode === 'static') {
        out[pc.id] = { ip: pc.ip ?? '', gateway: pc.gateway ?? '', note: 'Static IP' };
        return;
      }
      const seg = segmentOf(pc.id);
      const router = devs.find((d) => d.type === 'router' && seg.has(d.id) && d.dhcpOn);
      if (router) out[pc.id] = { ip: `192.168.1.${100 + idx}`, gateway: ROUTER_IP, note: 'From the router\'s DHCP' };
      else out[pc.id] = { ip: `169.254.${(idx * 37) % 255}.${(idx * 91 + 7) % 255}`, gateway: '', note: 'APIPA — no DHCP server reachable' };
    });
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [devs, links]);

  const pingHost = (srcId: string, dstId: string): { ok: boolean; text: string } => {
    const s = byId(srcId);
    const d = byId(dstId);
    if (!s || !d) return { ok: false, text: 'Choose a source and destination.' };
    const se = effective[srcId];
    const de = effective[dstId];
    if (!validIp(se?.ip)) return { ok: false, text: `${s.label}: no valid IP address. Give it an IP (static) or use DHCP.` };
    if (!validIp(de?.ip)) return { ok: false, text: `${d.label}: no valid IP address.` };
    if (se.ip.startsWith('169.254') || de.ip.startsWith('169.254')) return { ok: false, text: `A device has an APIPA address (169.254.x.x) — it did not get an IP from DHCP. You need a router with DHCP ON connected to the LAN.` };
    if (se.ip === de.ip) return { ok: false, text: `IP conflict! ${s.label} and ${d.label} have the same IP (${se.ip}).` };
    if (!segmentOf(srcId).has(dstId)) return { ok: false, text: `There is no physical path from ${s.label} to ${d.label}. Connect them to the same switch.` };
    if (net24(se.ip) !== net24(de.ip)) return { ok: false, text: `Different networks: ${net24(se.ip)}.x vs ${net24(de.ip)}.x (/24). They need a router to talk — or fix the IP.` };
    return { ok: true, text: `Reply from ${de.ip}: bytes=32 time=1ms TTL=128 — ${s.label} and ${d.label} are on the same LAN (${net24(se.ip)}.0/24) through the switch.` };
  };

  const pingInternet = (srcId: string): { ok: boolean; text: string } => {
    const s = byId(srcId);
    if (!s) return { ok: false, text: 'Choose a source.' };
    const se = effective[srcId];
    if (!validIp(se?.ip) || se.ip.startsWith('169.254')) return { ok: false, text: `${s.label}: no valid IP (${se?.ip || 'none'}). ${s.mode === 'dhcp' ? 'No DHCP server reachable — connect it to a router with DHCP ON.' : ''}` };
    if (!se.gateway) return { ok: false, text: `${s.label}: no Default Gateway. The PC does not know where to send traffic bound for the Internet.` };
    const seg = segmentOf(srcId);
    const router = devs.find((d) => d.type === 'router' && seg.has(d.id));
    if (!router) return { ok: false, text: `${s.label}: there is no router on its LAN. Connect the router to the switch.` };
    if (se.gateway !== ROUTER_IP) return { ok: false, text: `${s.label}: wrong Default Gateway (${se.gateway}). The router is ${ROUTER_IP}.` };
    if (net24(se.ip) !== net24(ROUTER_IP)) return { ok: false, text: `${s.label}: the IP (${se.ip}) is not on the router\'s network (192.168.1.x).` };
    if (!neighbors(router.id).some((n) => byId(n)?.type === 'isp')) return { ok: false, text: 'The router has no connection to the ISP/Internet. Connect the router to the ISP.' };
    return { ok: true, text: `Reply from 8.8.8.8: bytes=32 time=24ms TTL=117 — ${s.label} → Switch → Router (${ROUTER_IP}) → ISP → Internet.` };
  };

  const add = (type: DevType) => {
    if (devs.length >= 12) {
      setNotice('The simulator allows a maximum of 12 devices.');
      return;
    }
    const count = devs.filter((d) => d.type === type).length + 1;
    const id = `${type}${Date.now() % 100000}`;
    const pos = { pc: { x: 20 + count * 15, y: 80 }, switch: { x: 45, y: 50 }, router: { x: 45, y: 22 }, isp: { x: 82, y: 15 } }[type];
    const d: Dev = { id, type, label: type === 'pc' ? `PC-${devs.filter((x) => x.type === 'pc').length + 1}` : `${TYPE_LABEL[type]}${count > 1 ? ` ${count}` : ''}`, x: Math.min(90, pos.x), y: pos.y, ...(type === 'pc' ? { mode: 'dhcp' as const } : {}), ...(type === 'router' ? { dhcpOn: true } : {}) };
    setDevs((ds) => [...ds, d]);
    emit(`builder:add:${type}`);
    setNotice(`Added ${d.label}. ${type === 'router' ? `LAN IP: ${ROUTER_IP}, DHCP: ON.` : ''}`);
  };

  const connect = (a: string, b: string) => {
    if (a === b) return;
    const da = byId(a);
    const db = byId(b);
    if (!da || !db) return;
    if (links.some((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a))) {
      setNotice('Those two are already connected.');
      return;
    }
    if ((da.type === 'isp' && db.type !== 'router') || (db.type === 'isp' && da.type !== 'router')) {
      setNotice('In a real setup, the ISP (modem/WAN) plugs into the ROUTER\'s WAN port, not directly into a switch or PC.');
      return;
    }
    setLinks((ls) => [...ls, { a, b }]);
    setNotice(`Connected: ${da.label} ↔ ${db.label}`);
    emit('builder:connect');
  };

  const clickDevice = (id: string) => {
    if (connectMode) {
      if (!connectFrom) {
        setConnectFrom(id);
        setNotice(`Selected ${byId(id)?.label}. Now click the device to connect it to.`);
      } else {
        connect(connectFrom, id);
        setConnectFrom(null);
      }
      return;
    }
    setSelected(id);
  };

  const remove = (id: string) => {
    setDevs((ds) => ds.filter((d) => d.id !== id));
    setLinks((ls) => ls.filter((l) => l.a !== id && l.b !== id));
    setSelected(null);
  };
  const update = (id: string, p: Partial<Dev>) => setDevs((ds) => ds.map((d) => (d.id === id ? { ...d, ...p } : d)));

  const onPointerDown = (e: RPointerEvent, id: string) => {
    if (connectMode) return;
    drag.current = { id, moved: false };
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e: RPointerEvent) => {
    if (!drag.current || !canvas.current) return;
    const r = canvas.current.getBoundingClientRect();
    const x = Math.max(5, Math.min(95, ((e.clientX - r.left) / r.width) * 100));
    const y = Math.max(8, Math.min(92, ((e.clientY - r.top) / r.height) * 100));
    drag.current.moved = true;
    update(drag.current.id, { x, y });
  };
  const onPointerUp = () => {
    drag.current = null;
  };

  const runPing = () => {
    emit('builder:ping');
    setPingResult(pingDst === 'internet' ? pingInternet(pingSrc) : pingHost(pingSrc, pingDst));
  };

  const checkGoal = () => {
    const pcs = devs.filter((d) => d.type === 'pc');
    const lines: string[] = [];
    let ok = true;
    if (goal === 'lan-basic') {
      if (pcs.length < 3) {
        ok = false;
        lines.push('You need 3 PCs.');
      }
      for (let i = 0; i < pcs.length; i++)
        for (let j = i + 1; j < pcs.length; j++) {
          const r = pingHost(pcs[i].id, pcs[j].id);
          if (!r.ok) ok = false;
          lines.push(`${r.ok ? '✅' : '❌'} ${pcs[i].label} ↔ ${pcs[j].label}: ${r.ok ? 'can talk' : r.text}`);
        }
    } else if (goal === 'internet-office') {
      if (pcs.length < 3) {
        ok = false;
        lines.push('You need at least 3 PCs.');
      }
      for (const pc of pcs) {
        const r = pingInternet(pc.id);
        if (!r.ok) ok = false;
        lines.push(`${r.ok ? '✅' : '❌'} ${pc.label} → Internet: ${r.ok ? `OK (IP ${effective[pc.id].ip})` : r.text}`);
      }
    }
    setGoalReport({ ok, lines });
    emit(ok ? `goal:${goal}` : `goal-fail:${goal}`);
  };

  const sel = selected ? byId(selected) : null;
  const pcs = devs.filter((d) => d.type === 'pc');

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-950/50 p-3">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <SimBadge />
        <span className="text-xs text-slate-400">Add:</span>
        {(['pc', 'switch', 'router', 'isp'] as DevType[]).map((t) => (
          <Button key={t} size="sm" variant="secondary" icon={ICON[t]} onClick={() => add(t)}>{TYPE_LABEL[t]}</Button>
        ))}
        <Button size="sm" variant={connectMode ? 'primary' : 'secondary'} icon="Cable" onClick={() => { setConnectMode(!connectMode); setConnectFrom(null); setNotice(!connectMode ? 'Connect mode: click the first device, then the second.' : null); }} aria-pressed={connectMode}>
          {connectMode ? 'Connect mode: ON' : 'Connect a cable'}
        </Button>
      </div>
      {notice && <p className="mb-2 rounded-lg bg-slate-800/70 px-3 py-1.5 text-xs text-slate-200" role="status">{notice}</p>}

      <div ref={canvas} className="relative h-80 touch-none select-none overflow-hidden rounded-lg border border-slate-800 bg-[radial-gradient(circle,rgba(148,163,184,0.12)_1px,transparent_1px)] [background-size:20px_20px]" onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerLeave={onPointerUp}>
        <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {links.map((l, i) => {
            const a = byId(l.a);
            const b = byId(l.b);
            if (!a || !b) return null;
            return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={a.type === 'isp' || b.type === 'isp' ? '#22d3ee' : '#a78bfa'} strokeWidth="2" vectorEffect="non-scaling-stroke" />;
          })}
        </svg>
        {devs.map((d) => {
          const eff = effective[d.id];
          return (
            <button
              key={d.id}
              type="button"
              onPointerDown={(e) => onPointerDown(e, d.id)}
              onClick={() => {
                if (drag.current?.moved) return;
                clickDevice(d.id);
              }}
              style={{ left: `${d.x}%`, top: `${d.y}%` }}
              className={`absolute flex -translate-x-1/2 -translate-y-1/2 cursor-grab flex-col items-center rounded-lg border px-2 py-1 text-[10px] font-semibold active:cursor-grabbing focus-ring ${
                connectFrom === d.id ? 'border-cyan-300 bg-cyan-500/30' : selected === d.id ? 'border-violet-400 bg-violet-500/25' : 'border-slate-600 bg-slate-800/95 hover:border-slate-400'
              }`}
              aria-label={`${d.label} (${TYPE_LABEL[d.type]})`}
            >
              <Icon name={ICON[d.type]} className="h-5 w-5" />
              <span>{d.label}</span>
              {d.type === 'pc' && <span className={`font-mono text-[9px] ${eff?.ip.startsWith('169.254') ? 'text-amber-300' : 'text-slate-400'}`}>{eff?.ip || 'no IP'}</span>}
              {d.type === 'router' && <span className="font-mono text-[9px] text-slate-400">{ROUTER_IP}</span>}
            </button>
          );
        })}
        {devs.length === 0 && <p className="absolute inset-0 flex items-center justify-center text-sm text-slate-500">No devices — add some with the buttons above.</p>}
      </div>

      {/* Accessible connect form */}
      <div className="mt-2 flex flex-wrap items-end gap-2 text-xs">
        <label className="text-slate-400">Connect:
          <select value={selA} onChange={(e) => setSelA(e.target.value)} className="ml-1 rounded border border-slate-700 bg-slate-900 px-2 py-1 focus-ring">
            <option value="">—</option>
            {devs.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
          </select>
        </label>
        <label className="text-slate-400">to:
          <select value={selB} onChange={(e) => setSelB(e.target.value)} className="ml-1 rounded border border-slate-700 bg-slate-900 px-2 py-1 focus-ring">
            <option value="">—</option>
            {devs.map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
          </select>
        </label>
        <Button size="sm" variant="secondary" onClick={() => selA && selB && connect(selA, selB)} disabled={!selA || !selB}>Connect</Button>
        {links.length > 0 && <Button size="sm" variant="ghost" icon="Unlink" onClick={() => { setLinks([]); setNotice('Removed all cables.'); }}>Remove all cables</Button>}
      </div>

      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-xs">
          <div className="mb-2 font-semibold text-white">Device settings</div>
          {sel ? (
            <div className="space-y-2">
              <div className="font-semibold text-cyan-300">{sel.label} <span className="text-slate-400">({TYPE_LABEL[sel.type]})</span></div>
              {sel.type === 'pc' && (
                <>
                  <div className="flex gap-1" role="group" aria-label="IP mode">
                    {(['dhcp', 'static'] as const).map((m) => (
                      <button key={m} type="button" aria-pressed={sel.mode === m} onClick={() => update(sel.id, { mode: m, ...(m === 'static' && !sel.ip ? { ip: '192.168.1.50', gateway: '' } : {}) })} className={`rounded px-2 py-1 font-semibold focus-ring ${sel.mode === m ? 'bg-violet-600 text-white' : 'bg-slate-800 text-slate-300'}`}>
                        {m === 'dhcp' ? 'DHCP (automatic)' : 'Static'}
                      </button>
                    ))}
                  </div>
                  {sel.mode === 'static' ? (
                    <>
                      <label className="block text-slate-400">IP address
                        <input value={sel.ip ?? ''} onChange={(e) => update(sel.id, { ip: e.target.value.trim() })} className="mt-0.5 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 font-mono text-slate-100 focus-ring" />
                      </label>
                      <label className="block text-slate-400">Default gateway
                        <input value={sel.gateway ?? ''} onChange={(e) => update(sel.id, { gateway: e.target.value.trim() })} placeholder="(blangko)" className="mt-0.5 w-full rounded border border-slate-700 bg-slate-950 px-2 py-1 font-mono text-slate-100 focus-ring" />
                      </label>
                      <div className="text-slate-500">Subnet mask: 255.255.255.0 (/24)</div>
                    </>
                  ) : (
                    <div className="text-slate-300">IP: <span className="font-mono">{effective[sel.id]?.ip}</span><br />Gateway: <span className="font-mono">{effective[sel.id]?.gateway || '(none)'}</span><br /><span className="text-slate-500">{effective[sel.id]?.note}</span></div>
                  )}
                </>
              )}
              {sel.type === 'router' && (
                <label className="flex items-center gap-2 text-slate-200">
                  <input type="checkbox" checked={!!sel.dhcpOn} onChange={(e) => update(sel.id, { dhcpOn: e.target.checked })} className="accent-violet-500" /> DHCP server ON (hands out 192.168.1.100+)
                </label>
              )}
              {sel.type === 'switch' && <p className="text-slate-400">Nothing to configure — an unmanaged switch is plug and play.</p>}
              {sel.type === 'isp' && <p className="text-slate-400">Represents the modem/ISP and the whole Internet (8.8.8.8).</p>}
              <div className="text-slate-500">Connected to: {neighbors(sel.id).map((n) => byId(n)?.label).join(', ') || 'none'}</div>
              <Button size="sm" variant="ghost" icon="Trash2" onClick={() => remove(sel.id)}>Remove</Button>
            </div>
          ) : (
            <p className="text-slate-400">Click a device to configure it. Drag to move it.</p>
          )}
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-xs">
          <div className="mb-2 font-semibold text-white">Ping test</div>
          <div className="flex flex-wrap items-center gap-1">
            <select aria-label="Source" value={pingSrc} onChange={(e) => setPingSrc(e.target.value)} className="rounded border border-slate-700 bg-slate-950 px-2 py-1 focus-ring">
              {pcs.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            </select>
            <Icon name="ArrowRight" className="h-3 w-3" />
            <select aria-label="Destination" value={pingDst} onChange={(e) => setPingDst(e.target.value)} className="rounded border border-slate-700 bg-slate-950 px-2 py-1 focus-ring">
              <option value="internet">Internet (8.8.8.8)</option>
              {pcs.filter((p) => p.id !== pingSrc).map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            </select>
            <Button size="sm" icon="Play" onClick={runPing} disabled={!pcs.length}>Ping</Button>
          </div>
          {pingResult && <p className={`anim-up mt-2 rounded p-2 ${pingResult.ok ? 'bg-emerald-500/10 text-emerald-200' : 'bg-rose-500/10 text-rose-200'}`}>{pingResult.text}</p>}
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-xs">
          <div className="mb-2 font-semibold text-white">Goal</div>
          {goal === 'free' ? (
            <p className="text-slate-400">Free build mode — experiment! Try building a network with internet access.</p>
          ) : (
            <>
              <p className="mb-2 text-slate-300">{goal === 'lan-basic' ? 'All 3 PCs must be able to ping each other.' : 'All PCs (DHCP) must be able to ping the Internet.'}</p>
              <Button size="sm" variant="success" icon="Target" onClick={checkGoal}>Check goal</Button>
              {goalReport && (
                <ul className={`anim-up mt-2 space-y-1 rounded p-2 ${goalReport.ok ? 'bg-emerald-500/10 text-emerald-200' : 'bg-amber-500/10 text-amber-100'}`}>
                  {goalReport.lines.map((l, i) => <li key={i}>{l}</li>)}
                </ul>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
