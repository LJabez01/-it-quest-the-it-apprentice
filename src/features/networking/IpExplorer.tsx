import { useState } from 'react';
import { Icon } from '../../components/Icon';
import { Button } from '../../components/ui';

function parseIp(s: string): number[] | null {
  const m = s.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return null;
  const o = m.slice(1).map(Number);
  return o.every((n) => n >= 0 && n <= 255) ? o : null;
}

export function classifyIp(o: number[]): { kind: 'private' | 'public' | 'loopback' | 'apipa' | 'special'; label: string; explain: string } {
  const [a, b] = o;
  if (a === 127) return { kind: 'loopback', label: 'Loopback', explain: 'This is the device itself (localhost). Used to test the network stack — it never leaves the machine.' };
  if (a === 169 && b === 254) return { kind: 'apipa', label: 'APIPA (self-assigned)', explain: 'Windows assigned it to itself because it could NOT get an IP from the DHCP server. Red flag: no internet and often no LAN access.' };
  if (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) return { kind: 'private', label: 'Private IP', explain: 'Used inside the LAN. Not directly reachable from the Internet — it goes through the router\'s NAT to get online.' };
  if (a === 0 || a >= 224) return { kind: 'special', label: 'Special / reserved', explain: 'A reserved range (multicast, broadcast, or experimental) — not a normal device IP.' };
  return { kind: 'public', label: 'Public IP', explain: 'Unique across the whole Internet and provided by the ISP. E.g. 8.8.8.8 is Google\'s public DNS server.' };
}

const MASKS = [
  { cidr: 8, mask: '255.0.0.0' },
  { cidr: 16, mask: '255.255.0.0' },
  { cidr: 24, mask: '255.255.255.0' },
];

export function IpExplorer({ onEvent }: { onEvent?: (e: string) => void }) {
  const [ip, setIp] = useState('192.168.1.25');
  const [cidr, setCidr] = useState(24);
  const [result, setResult] = useState<ReturnType<typeof classifyIp> | null>(null);
  const [err, setErr] = useState('');
  const [a, setA] = useState('192.168.1.50');
  const [b, setB] = useState('192.168.2.50');
  const [cmp, setCmp] = useState<string | null>(null);

  const octets = parseIp(ip);
  const check = () => {
    const o = parseIp(ip);
    if (!o) {
      setErr('Not a valid IPv4 address. Format: four numbers (0–255) separated by dots, e.g. 192.168.1.25');
      setResult(null);
      return;
    }
    setErr('');
    const r = classifyIp(o);
    setResult(r);
    onEvent?.(`ip:check:${r.kind}`);
  };
  const compare = () => {
    const oa = parseIp(a);
    const ob = parseIp(b);
    if (!oa || !ob) {
      setCmp('Please enter two valid IPv4 addresses.');
      return;
    }
    const n = cidr / 8;
    const na = oa.slice(0, n).join('.');
    const nb = ob.slice(0, n).join('.');
    onEvent?.('ip:compare');
    setCmp(
      na === nb
        ? `✅ Same network (${na}.x using /${cidr}). They can talk directly through a switch.`
        : `❌ Different networks (${na} vs ${nb} using /${cidr}). They need to go through a router to talk.`,
    );
  };

  const nOct = cidr / 8;
  return (
    <div className="grid gap-4 rounded-xl border border-slate-700 bg-slate-950/50 p-4 lg:grid-cols-2">
      <div className="space-y-3">
        <h4 className="flex items-center gap-2 font-semibold text-white"><Icon name="Search" className="h-4 w-4 text-cyan-300" /> IP Address Checker</h4>
        <div className="flex flex-wrap gap-2">
          <label className="sr-only" htmlFor="ipx">IP address</label>
          <input id="ipx" value={ip} onChange={(e) => setIp(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && check()} className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm focus-ring" />
          <label className="sr-only" htmlFor="cidr">Subnet mask</label>
          <select id="cidr" value={cidr} onChange={(e) => setCidr(Number(e.target.value))} className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-2 text-sm focus-ring">
            {MASKS.map((m) => <option key={m.cidr} value={m.cidr}>/{m.cidr} ({m.mask})</option>)}
          </select>
          <Button size="sm" onClick={check}>Check</Button>
        </div>
        <div className="flex flex-wrap gap-1.5 text-xs">
          {['192.168.1.25', '10.0.5.130', '8.8.8.8', '127.0.0.1', '169.254.33.7', '172.20.1.5'].map((x) => (
            <button key={x} type="button" onClick={() => setIp(x)} className="rounded border border-slate-700 px-2 py-0.5 font-mono text-slate-300 hover:border-cyan-500 focus-ring">{x}</button>
          ))}
        </div>
        {err && <p className="text-sm text-rose-300">{err}</p>}
        {octets && (
          <div className="flex flex-wrap items-center gap-1 font-mono text-lg" aria-label="Network and host parts">
            {octets.map((o, i) => (
              <span key={i} className="flex items-center gap-1">
                <span className={`rounded px-2 py-1 ${i < nOct ? 'bg-violet-500/25 text-violet-100' : 'bg-cyan-500/20 text-cyan-100'}`}>{o}</span>
                {i < 3 && <span className="text-slate-500">.</span>}
              </span>
            ))}
          </div>
        )}
        {octets && (
          <div className="text-xs text-slate-400">
            <span className="mr-3"><span className="mr-1 inline-block h-2 w-2 rounded bg-violet-400" />Network part</span>
            <span><span className="mr-1 inline-block h-2 w-2 rounded bg-cyan-400" />Host part</span>
            <div className="mt-1">Network address: <b className="font-mono text-slate-200">{[...octets.slice(0, nOct), ...Array(4 - nOct).fill(0)].join('.')}</b></div>
            <div className="mt-1 font-mono text-[11px] text-slate-500">Binary: {octets.map((o) => o.toString(2).padStart(8, '0')).join('.')}</div>
          </div>
        )}
        {result && (
          <div className="anim-up rounded-lg border border-slate-700 bg-slate-900/60 p-3 text-sm">
            <div className={`font-semibold ${result.kind === 'apipa' ? 'text-amber-300' : result.kind === 'public' ? 'text-cyan-300' : 'text-violet-300'}`}>{result.label}</div>
            <p className="text-slate-300">{result.explain}</p>
          </div>
        )}
      </div>
      <div className="space-y-3">
        <h4 className="flex items-center gap-2 font-semibold text-white"><Icon name="Network" className="h-4 w-4 text-cyan-300" /> Same network?</h4>
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="text-xs text-slate-400">PC A
            <input value={a} onChange={(e) => setA(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm text-slate-100 focus-ring" />
          </label>
          <label className="text-xs text-slate-400">PC B
            <input value={b} onChange={(e) => setB(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 font-mono text-sm text-slate-100 focus-ring" />
          </label>
        </div>
        <p className="text-xs text-slate-400">Uses the subnet mask selected on the left (/{cidr}).</p>
        <Button size="sm" variant="secondary" onClick={compare}>Compare</Button>
        {cmp && <p className="anim-up rounded-lg border border-slate-700 bg-slate-900/60 p-3 text-sm text-slate-200">{cmp}</p>}
      </div>
    </div>
  );
}
