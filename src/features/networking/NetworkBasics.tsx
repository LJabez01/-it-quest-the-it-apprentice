import { useState } from 'react';
import { Icon } from '../../components/Icon';
import { Button, SimBadge } from '../../components/ui';

type NodeId = 'pc1' | 'pc2' | 'pc3' | 'switch' | 'router' | 'isp' | 'web';
const NODES: Record<NodeId, { x: number; y: number; label: string; icon: string; info: string }> = {
  pc1: { x: 10, y: 80, label: 'PC-1 (192.168.1.10)', icon: 'Monitor', info: 'An end device. Its IP address comes from the router\'s DHCP. Its default gateway is 192.168.1.1.' },
  pc2: { x: 30, y: 80, label: 'PC-2 (192.168.1.11)', icon: 'Monitor', info: 'Another device on the same LAN. PC-1 reaches it directly through the switch.' },
  pc3: { x: 50, y: 80, label: 'Printer (192.168.1.30)', icon: 'Printer', info: 'A network printer — also a device on the LAN with its own IP.' },
  switch: { x: 30, y: 45, label: 'Switch', icon: 'Server', info: 'Connects devices INSIDE the LAN. It knows which port each device is plugged into (using the MAC address), so it only sends data there.' },
  router: { x: 58, y: 18, label: 'Router (192.168.1.1)', icon: 'Router', info: 'The "default gateway" — connects the LAN to other networks (the Internet). It is often also the DHCP server and does NAT.' },
  isp: { x: 78, y: 18, label: 'ISP / WAN', icon: 'Globe', info: 'Internet Service Provider (e.g. PLDT, Globe, Converge). The path to the Internet — this is the WAN.' },
  web: { x: 90, y: 55, label: 'Web server (google.com)', icon: 'Server', info: 'The server of the website you want to open, out on the Internet.' },
};
const LINKS: [NodeId, NodeId][] = [['pc1', 'switch'], ['pc2', 'switch'], ['pc3', 'switch'], ['switch', 'router'], ['router', 'isp'], ['isp', 'web']];

const PATHS: Record<'local' | 'internet', { path: NodeId[]; steps: string[] }> = {
  local: { path: ['pc1', 'switch', 'pc2'], steps: ['PC-1: "PC-2 is on the same network (192.168.1.x), so I will send it directly."', 'Switch: "PC-2 is on port 2 — I will forward it there."', 'PC-2: "Got it! 🎉" — It never went through the router.'] },
  internet: { path: ['pc1', 'switch', 'router', 'isp', 'web'], steps: ['PC-1: "google.com is not on the LAN, so I will send it to the default gateway (router)."', 'Switch: "This is for the router — forwarding it."', 'Router: "I will translate the private IP to the public IP (NAT) and send it to the ISP."', 'ISP: "I will forward it in the right direction across the Internet."', 'Web server: "Request received — the reply goes back the same way."'] },
};

export function NetworkBasics({ onEvent }: { onEvent?: (e: string) => void }) {
  const [sel, setSel] = useState<NodeId | null>(null);
  const [anim, setAnim] = useState<{ kind: 'local' | 'internet'; step: number } | null>(null);

  const send = (kind: 'local' | 'internet') => {
    onEvent?.(`nb:send:${kind}`);
    setAnim({ kind, step: 0 });
    const total = PATHS[kind].path.length;
    for (let i = 1; i < total; i++) window.setTimeout(() => setAnim({ kind, step: i }), i * 900);
  };
  const active = anim ? PATHS[anim.kind].path[anim.step] : null;
  const onPath = (a: NodeId, b: NodeId) => {
    if (!anim) return false;
    const p = PATHS[anim.kind].path.slice(0, anim.step + 1);
    for (let i = 0; i < p.length - 1; i++) if ((p[i] === a && p[i + 1] === b) || (p[i] === b && p[i + 1] === a)) return true;
    return false;
  };

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-950/50 p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs text-slate-400"><Icon name="Network" className="h-4 w-4" /> Bayanihan Corp. — 3rd floor LAN <SimBadge /></div>
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" icon="Send" onClick={() => send('local')}>PC-1 → PC-2 (LAN)</Button>
          <Button size="sm" icon="Globe" onClick={() => send('internet')}>PC-1 → google.com</Button>
        </div>
      </div>
      <div className="relative h-72 w-full overflow-hidden rounded-lg bg-gradient-to-b from-slate-900 to-slate-950">
        <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <rect x="2" y="32" width="60" height="64" rx="3" fill="none" stroke="#7c3aed" strokeOpacity="0.4" strokeDasharray="1.5 1.5" vectorEffect="non-scaling-stroke" />
          {LINKS.map(([a, b]) => (
            <line key={a + b} x1={NODES[a].x} y1={NODES[a].y} x2={NODES[b].x} y2={NODES[b].y} stroke={onPath(a, b) ? '#22d3ee' : '#475569'} strokeWidth={onPath(a, b) ? 3 : 1.5} vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
        <span className="absolute left-[3%] top-[33%] text-[10px] font-semibold text-violet-300">LAN 192.168.1.0/24</span>
        <span className="absolute right-[3%] top-[3%] text-[10px] font-semibold text-cyan-300">WAN / Internet</span>
        {(Object.keys(NODES) as NodeId[]).map((id) => {
          const n = NODES[id];
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                setSel(id);
                onEvent?.(`nb:inspect:${id}`);
              }}
              style={{ left: `${n.x}%`, top: `${n.y}%` }}
              className={`absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-0.5 rounded-lg border px-2 py-1 text-[10px] font-semibold transition focus-ring ${
                active === id ? 'scale-110 border-cyan-300 bg-cyan-500/30 text-white shadow-lg shadow-cyan-500/30' : sel === id ? 'border-violet-400 bg-violet-500/20 text-white' : 'border-slate-600 bg-slate-800/90 text-slate-200 hover:border-slate-400'
              }`}
            >
              <Icon name={n.icon} className="h-5 w-5" />
              <span className="max-w-[90px] text-center leading-tight">{n.label}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-sm" aria-live="polite">
          {sel ? (
            <>
              <div className="mb-1 font-semibold text-cyan-300">{NODES[sel].label}</div>
              <p className="text-slate-300">{NODES[sel].info}</p>
            </>
          ) : (
            <p className="text-slate-400">Click a device to learn what it does.</p>
          )}
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 text-sm" aria-live="polite">
          {anim ? (
            <ol className="list-decimal space-y-1 pl-5 text-slate-300">
              {PATHS[anim.kind].steps.slice(0, anim.step + 1).map((s, i) => <li key={i} className="anim-up">{s}</li>)}
            </ol>
          ) : (
            <p className="text-slate-400">Send a packet to see the path it takes, step by step.</p>
          )}
        </div>
      </div>
    </div>
  );
}
