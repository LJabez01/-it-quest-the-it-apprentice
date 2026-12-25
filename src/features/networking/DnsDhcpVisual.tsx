import { useRef, useState } from 'react';
import { Icon } from '../../components/Icon';
import { Button, SimBadge } from '../../components/ui';

type Flow = 'dhcp' | 'dns';
interface Step {
  from: string;
  to: string;
  msg: string;
  fail?: boolean;
}

const FLOWS: Record<Flow, { ok: Step[]; fail: Step[]; failSummary: string; okSummary: string }> = {
  dhcp: {
    ok: [
      { from: 'Laptop', to: 'Network (broadcast)', msg: 'DISCOVER: "Is there a DHCP server out there? I need an IP!"' },
      { from: 'DHCP Server (Router)', to: 'Laptop', msg: 'OFFER: "You can use 192.168.1.105, gateway 192.168.1.1, DNS 192.168.1.1."' },
      { from: 'Laptop', to: 'DHCP Server (Router)', msg: 'REQUEST: "Okay, I will take 192.168.1.105."' },
      { from: 'DHCP Server (Router)', to: 'Laptop', msg: 'ACK: "Confirmed! It is yours for 24 hours (lease)."' },
    ],
    fail: [
      { from: 'Laptop', to: 'Network (broadcast)', msg: 'DISCOVER: "Is there a DHCP server out there?"' },
      { from: 'Laptop', to: '(no answer)', msg: '... timeout ... DISCOVER again ...', fail: true },
      { from: 'Laptop', to: 'Itself', msg: 'No DHCP server answered → APIPA: 169.254.88.12, no gateway.', fail: true },
    ],
    okSummary: 'Result: The laptop has a valid IP, gateway, and DNS — ready for the internet.',
    failSummary: 'Result: 169.254.x.x (APIPA) and no default gateway → no internet. Fix: check the DHCP server/connection, then ipconfig /renew.',
  },
  dns: {
    ok: [
      { from: 'Browser', to: 'DNS Resolver (PC)', msg: '"What is the IP of google.com?" (checks the cache first)' },
      { from: 'PC', to: 'DNS Server (192.168.1.1)', msg: '"I do not know — DNS server, what is the IP of google.com?"' },
      { from: 'DNS Server', to: 'PC', msg: '"google.com is 142.250.66.78."' },
      { from: 'Browser', to: '142.250.66.78', msg: 'Connecting to the website using the IP. 🎉' },
    ],
    fail: [
      { from: 'Browser', to: 'DNS Resolver (PC)', msg: '"What is the IP of google.com?"' },
      { from: 'PC', to: 'DNS Server (10.99.0.53)', msg: '"What is the IP of google.com?" ... no answer (the DNS server is wrong or down)', fail: true },
      { from: 'Browser', to: '(error)', msg: 'DNS_PROBE_FINISHED_NXDOMAIN — "This site can\'t be reached"', fail: true },
    ],
    okSummary: 'Result: The name was resolved to an IP and the website opened.',
    failSummary: 'Result: The internet still works (ping 8.8.8.8 works), but no website opens by name. Fix: correct the DNS server setting, ipconfig /flushdns.',
  },
};

export function DnsDhcpVisual({ onEvent }: { onEvent?: (e: string) => void }) {
  const [flow, setFlow] = useState<Flow>('dhcp');
  const [failMode, setFailMode] = useState(false);
  const [shown, setShown] = useState(0);
  const [running, setRunning] = useState(false);
  const timers = useRef<number[]>([]);

  const steps = failMode ? FLOWS[flow].fail : FLOWS[flow].ok;
  const run = () => {
    timers.current.forEach(clearTimeout);
    setShown(0);
    setRunning(true);
    onEvent?.(`dd:${flow}:${failMode ? 'fail' : 'ok'}`);
    steps.forEach((_, i) => {
      timers.current.push(window.setTimeout(() => {
        setShown(i + 1);
        if (i === steps.length - 1) setRunning(false);
      }, (i + 1) * 900));
    });
  };

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-950/50 p-4">
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="flex rounded-lg border border-slate-700 p-0.5" role="group" aria-label="Choose the protocol">
          {(['dhcp', 'dns'] as Flow[]).map((f) => (
            <button key={f} type="button" aria-pressed={flow === f} onClick={() => { setFlow(f); setShown(0); }} className={`rounded-md px-3 py-1 text-sm font-semibold focus-ring ${flow === f ? 'bg-violet-600 text-white' : 'text-slate-300'}`}>
              {f.toUpperCase()}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-300">
          <input type="checkbox" checked={failMode} onChange={(e) => { setFailMode(e.target.checked); setShown(0); }} className="h-4 w-4 accent-rose-500" />
          Simulate a failure
        </label>
        <Button size="sm" icon="Play" onClick={run} disabled={running}>{running ? 'Running...' : 'Run the animation'}</Button>
        <SimBadge />
      </div>
      <ol className="space-y-2" aria-live="polite">
        {steps.slice(0, shown).map((s, i) => (
          <li key={i} className={`anim-up flex gap-3 rounded-lg border p-3 text-sm ${s.fail ? 'border-rose-500/40 bg-rose-500/10' : 'border-slate-700 bg-slate-900/60'}`}>
            <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${s.fail ? 'bg-rose-500 text-white' : 'bg-cyan-500 text-slate-950'}`}>{i + 1}</span>
            <div>
              <div className="text-xs text-slate-400">
                {s.from} <Icon name="ArrowRight" className="inline h-3 w-3" /> {s.to}
              </div>
              <div className="text-slate-100">{s.msg}</div>
            </div>
          </li>
        ))}
      </ol>
      {shown === steps.length && shown > 0 && (
        <p className={`anim-up mt-3 rounded-lg p-3 text-sm ${failMode ? 'bg-amber-500/10 text-amber-100' : 'bg-emerald-500/10 text-emerald-100'}`}>
          {failMode ? FLOWS[flow].failSummary : FLOWS[flow].okSummary}
        </p>
      )}
      {shown === 0 && <p className="text-sm text-slate-400">Press "Run the animation" to see each step.</p>}
    </div>
  );
}
