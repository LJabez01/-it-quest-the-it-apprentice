import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { NetScenarioId, WidgetSpec } from '../types';
import { Button, Card, EmptyState, SimBadge } from '../components/ui';
import { Icon } from '../components/Icon';
import { RichText } from '../components/RichText';
import { WidgetHost } from '../features/widgets/WidgetHost';
import { TerminalSim } from '../features/networking/TerminalSim';

interface Lab {
  id: string;
  title: string;
  icon: string;
  group: 'Computer Troubleshooting' | 'Networking' | 'QA Testing';
  desc: string;
  spec?: WidgetSpec;
  sim: boolean;
}

const LABS: Lab[] = [
  { id: 'hardware', title: 'Hardware Explorer', icon: 'Cpu', group: 'Computer Troubleshooting', desc: 'Explore the CPU, RAM, storage, motherboard, GPU, and PSU — what they do and what the symptoms look like when something is wrong.', spec: { id: 'hardware-explorer' }, sim: false },
  { id: 'task-manager', title: 'Task Manager', icon: 'Activity', group: 'Computer Troubleshooting', desc: 'Free-play simulated Task Manager: sort processes, end tasks, and manage startup apps.', spec: { id: 'task-manager', scenario: 'free' }, sim: true },
  { id: 'device-manager', title: 'Device Manager', icon: 'CircuitBoard', group: 'Computer Troubleshooting', desc: 'Simulated Device Manager: view device status and driver details, and try update/rollback/enable.', spec: { id: 'device-manager', scenario: 'free' }, sim: true },
  { id: 'updates', title: 'Windows Update Center', icon: 'RefreshCw', group: 'Computer Troubleshooting', desc: 'Simulated Windows Update: check, install, restart, and update history.', spec: { id: 'update-center', scenario: 'free' }, sim: true },
  { id: 'triage', title: 'Ticket Triage', icon: 'Ticket', group: 'Computer Troubleshooting', desc: 'Prioritize support tickets based on impact and urgency.', spec: { id: 'ticket-triage' }, sim: true },
  { id: 'terminal', title: 'Network Terminal + Mystery Cases', icon: 'TerminalSquare', group: 'Networking', desc: 'Simulated command prompt (ipconfig, ping, nslookup, tracert). Includes a "mystery network" mode for practicing diagnosis.', sim: true },
  { id: 'builder', title: 'Network Builder', icon: 'Network', group: 'Networking', desc: 'Build your own network: PCs, switches, a router, and an ISP. Test it with ping.', spec: { id: 'network-builder', goal: 'free' }, sim: true },
  { id: 'basics', title: 'Network Basics Visualizer', icon: 'Router', group: 'Networking', desc: 'See how data travels across the LAN and out to the internet.', spec: { id: 'network-basics' }, sim: true },
  { id: 'ip', title: 'IP Address Explorer', icon: 'Hash', group: 'Networking', desc: 'Type any IP to find out whether it is private, public, APIPA, or loopback — and compare subnets.', spec: { id: 'ip-explorer' }, sim: false },
  { id: 'dns-dhcp', title: 'DNS and DHCP Visualizer', icon: 'Globe', group: 'Networking', desc: 'Watch DHCP and DNS step by step — including what happens when they fail.', spec: { id: 'dns-dhcp' }, sim: true },
  { id: 'shoplite', title: 'ShopLite Test Sandbox', icon: 'Globe', group: 'QA Testing', desc: 'The demo web store used in Phase 7. Run your manual test cases on the stable build, or switch to the buggy release candidate.', spec: { id: 'shoplite', buildPicker: true }, sim: true },
  { id: 'bug-hunt', title: 'Bug Hunt', icon: 'Bug', group: 'QA Testing', desc: 'Exploratory testing on a build with 9 planted defects. Reproduce each one, then write a bug report that gets verified.', spec: { id: 'bug-hunt' }, sim: true },
  { id: 'test-cases', title: 'Test Case Designer', icon: 'ClipboardList', group: 'QA Testing', desc: 'Write manual test cases for the ShopLite login requirements and get coaching on coverage, test data, and expected results.', spec: { id: 'test-case-designer' }, sim: false },
];

export function LabsPage() {
  const groups = ['Computer Troubleshooting', 'Networking', 'QA Testing'] as const;
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">Simulation Labs</h1>
        <p className="mt-1 text-slate-400">Free-play practice. There is no score here — feel free to experiment and make mistakes. All the tools here are <b>simulations</b> that run only in your browser; they do not change anything on your real computer or network.</p>
      </header>
      {groups.map((g) => (
        <section key={g} aria-labelledby={`g-${g}`} className="space-y-3">
          <h2 id={`g-${g}`} className="text-lg font-bold text-white">{g}</h2>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {LABS.filter((l) => l.group === g).map((l) => (
              <Link key={l.id} to={`/labs/${l.id}`} className="group rounded-2xl border border-slate-700/70 bg-slate-900/70 p-4 transition hover:-translate-y-0.5 hover:border-cyan-500/60 focus-ring">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300"><Icon name={l.icon} className="h-5 w-5" /></div>
                  <div className="font-semibold text-white">{l.title}</div>
                </div>
                <p className="mt-2 text-sm text-slate-400">{l.desc}</p>
              </Link>
            ))}
          </div>
        </section>
      ))}
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <Link to="/playground/sql" className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 focus-ring hover:border-emerald-400"><div className="flex items-center gap-2 font-semibold text-white"><Icon name="Database" className="h-5 w-5 text-emerald-300" /> SQL Playground</div><p className="mt-1 text-sm text-slate-400">A real SQLite database in your browser.</p></Link>
        <Link to="/playground/python" className="rounded-2xl border border-blue-500/30 bg-blue-500/5 p-4 focus-ring hover:border-blue-400"><div className="flex items-center gap-2 font-semibold text-white"><Icon name="Code2" className="h-5 w-5 text-blue-300" /> Python Playground</div><p className="mt-1 text-sm text-slate-400">Real Python (Pyodide) in your browser.</p></Link>
        <Link to="/playground/playwright" className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-4 focus-ring hover:border-rose-400"><div className="flex items-center gap-2 font-semibold text-white"><Icon name="Bug" className="h-5 w-5 text-rose-300" /> Playwright Playground</div><p className="mt-1 text-sm text-slate-400">Write test code that drives the ShopLite demo store.</p></Link>
      </section>
    </div>
  );
}

const MYSTERY: { id: NetScenarioId; label: string; answer: string }[] = [
  { id: 'healthy', label: 'Case A', answer: '**No problem** — the IP is valid, there is a gateway, and ping works by IP and by name. Sometimes the "problem" is somewhere else (e.g. the website itself or the browser).' },
  { id: 'dns-broken', label: 'Case B', answer: '**DNS problem** — `ping 8.8.8.8` works but `ping google.com` does not. The DNS server is set to an unreachable address. Fix: switch back to automatic DNS, then `ipconfig /flushdns`.' },
  { id: 'dhcp-fail', label: 'Case C', answer: '**DHCP failure** — the IP is 169.254.x.x (APIPA) and there is no default gateway. The PC cannot get an IP from the DHCP server. Fix: check the DHCP server/router, then run `ipconfig /renew`.' },
  { id: 'wrong-gateway', label: 'Case D', answer: '**Wrong default gateway** — there is an IP (static), but the gateway is set to 192.168.1.254, where there is no device. The real router is 192.168.1.1 (ping can reach it). That is why there is no reply even from 8.8.8.8. Fix: correct the gateway to 192.168.1.1 (or switch to automatic/DHCP).' },
  { id: 'no-internet-isp', label: 'Case E', answer: '**ISP / internet outage** — the gateway (router) is reachable, but 8.8.8.8 is not. tracert stops just past the router. Fix: check the modem/ISP; this is not a PC problem.' },
  { id: 'dns-typo', label: 'Case F', answer: '**DNS typo** — the DNS server is 8.8.8.80 (wrong). Ping works by IP but not by name. Fix: correct the DNS server address.' },
];

function TerminalLab() {
  const [mode, setMode] = useState<'free' | number>('free');
  const [reveal, setReveal] = useState(false);
  const net: NetScenarioId = mode === 'free' ? 'free' : MYSTERY[mode].id;
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor="mystery" className="text-sm text-slate-300">Scenario:</label>
        <select
          id="mystery"
          value={String(mode)}
          onChange={(e) => {
            setMode(e.target.value === 'free' ? 'free' : Number(e.target.value));
            setReveal(false);
          }}
          className="rounded-lg border border-slate-600 bg-slate-950 px-2 py-1.5 text-sm focus-ring"
        >
          <option value="free">Free play (healthy network)</option>
          {MYSTERY.map((m, i) => <option key={m.id} value={i}>Mystery network — {m.label}</option>)}
        </select>
      </div>
      {mode !== 'free' && (
        <p className="text-sm text-slate-400">Use the commands to figure out what is wrong with this network. Once you have a guess, reveal the answer.</p>
      )}
      <TerminalSim key={net} net={net} />
      {mode !== 'free' && (
        <div className="space-y-2">
          <Button variant="secondary" icon="Eye" onClick={() => setReveal((r) => !r)} aria-expanded={reveal}>{reveal ? 'Hide the answer' : 'Reveal the diagnosis'}</Button>
          {reveal && <div className="anim-up rounded-xl border border-violet-500/30 bg-violet-500/10 p-3 text-sm text-slate-200"><RichText text={MYSTERY[mode].answer} /></div>}
        </div>
      )}
    </div>
  );
}

export function LabPage() {
  const { simId } = useParams();
  const lab = LABS.find((l) => l.id === simId);
  if (!lab) return <EmptyState icon="FlaskConical" title="Lab not found" action={<Link to="/labs" className="text-cyan-300 underline">Back to Labs</Link>} />;
  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <Link to="/labs" className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-white focus-ring"><Icon name="ArrowLeft" className="h-4 w-4" /> Simulation Labs</Link>
      <header className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold text-white">{lab.title}</h1>
        {lab.sim && <SimBadge />}
      </header>
      <p className="text-slate-400">{lab.desc}</p>
      <Card className="p-4 sm:p-5">{lab.id === 'terminal' ? <TerminalLab /> : lab.spec ? <WidgetHost spec={lab.spec} /> : null}</Card>
    </div>
  );
}
