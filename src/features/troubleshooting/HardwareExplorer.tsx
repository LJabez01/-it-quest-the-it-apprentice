import { useState } from 'react';
import { Icon } from '../../components/Icon';
import { Pill } from '../../components/ui';

const PARTS = [
  { id: 'cpu', label: 'CPU', icon: 'Cpu', area: 'col-start-2 row-start-1', analogy: 'The chef in the kitchen', role: 'Processes all instructions. Measured in cores and GHz. Has a cooler (heatsink + fan) so it does not overheat.', symptoms: ['Always 100% CPU usage → some app is eating the processing power', 'Overheating → thermal throttling (slows itself down)', 'Loud fan because of dust'], tip: 'Clean out the dust and check the thermal paste when it overheats.' },
  { id: 'ram', label: 'RAM', icon: 'MemoryStick', area: 'col-start-3 row-start-1', analogy: 'The countertop / desk', role: 'Temporary memory for the apps running RIGHT NOW. It is cleared when the PC is turned off. Bigger = more apps at the same time.', symptoms: ['Slow when many apps are open', 'Beep codes and no display when it is not seated properly', 'Random crashes / blue screen when the stick is faulty'], tip: 'When upgrading, make sure the clips are locked and the type is compatible (e.g. DDR4 vs DDR5).' },
  { id: 'storage', label: 'Storage (SSD/HDD)', icon: 'HardDrive', area: 'col-start-1 row-start-2', analogy: 'The pantry or fridge', role: 'Permanent storage for Windows, apps, and files. HDD = spinning disk (slow). SSD = flash memory (fast).', symptoms: ['Slow boot and slow file opening (especially on an HDD)', 'A "click-click" sound → failing HDD — back it up now!', 'Full disk → cannot save or update'], tip: 'Upgrading from an HDD to an SSD is one of the best-value upgrades for an old PC.' },
  { id: 'motherboard', label: 'Motherboard', icon: 'CircuitBoard', area: 'col-start-2 row-start-2', analogy: 'The floor plan and wiring of the kitchen', role: 'The main circuit board that every component plugs into and talks through. It has the BIOS/UEFI firmware.', symptoms: ['No POST / no display even though the other parts are fine', 'Swollen or leaking capacitors', 'Some USB ports do not work'], tip: 'Once RAM, PSU, and GPU are ruled out, then suspect the motherboard.' },
  { id: 'gpu', label: 'GPU', icon: 'Monitor', area: 'col-start-3 row-start-2', analogy: 'The plating artist', role: 'Creates the images shown on the monitor. Integrated (built into the CPU) or dedicated (a separate graphics card).', symptoms: ['Strange lines, colors, or "artifacts" on the screen', 'Driver crash: "Display driver stopped responding"', 'No display from the dedicated card output'], tip: 'Check the display cable and driver first before suspecting the hardware.' },
  { id: 'psu', label: 'PSU', icon: 'Plug', area: 'col-start-1 row-start-1', analogy: 'The electricity in the kitchen', role: 'Converts AC power from the wall outlet into DC power for all components. Measured in watts (W).', symptoms: ['The PC does not turn on (no lights or fans)', 'Shuts off suddenly, especially under heavy load', 'A burning smell or a loud hum'], tip: 'Safety: never open the PSU itself — it holds dangerous charge even when unplugged.' },
];

export function HardwareExplorer({ onEvent }: { onEvent?: (e: string) => void }) {
  const [sel, setSel] = useState<string | null>(null);
  const [seen, setSeen] = useState<string[]>([]);
  const p = PARTS.find((x) => x.id === sel);
  const pick = (id: string) => {
    setSel(id);
    setSeen((s) => (s.includes(id) ? s : [...s, id]));
    onEvent?.(`inspect:${id}`);
  };
  return (
    <div className="grid gap-4 rounded-xl border border-slate-700 bg-slate-950/50 p-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div>
        <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
          <span>Inside the PC case (click a component)</span>
          <Pill>{seen.length}/{PARTS.length} inspected</Pill>
        </div>
        <div className="grid grid-cols-3 grid-rows-2 gap-2 rounded-xl border-2 border-slate-700 bg-gradient-to-br from-slate-900 to-slate-950 p-3">
          {PARTS.map((x) => (
            <button
              key={x.id}
              type="button"
              onClick={() => pick(x.id)}
              aria-pressed={sel === x.id}
              className={`${x.area} flex min-h-20 flex-col items-center justify-center gap-1 rounded-lg border p-2 text-center text-xs font-semibold transition focus-ring ${
                sel === x.id ? 'border-cyan-400 bg-cyan-500/15 text-white' : seen.includes(x.id) ? 'border-violet-500/50 bg-violet-500/10 text-slate-200' : 'border-slate-700 bg-slate-800/60 text-slate-300 hover:border-slate-500'
              }`}
            >
              <Icon name={x.icon} className="h-6 w-6" />
              {x.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-slate-500">Simplified diagram — not the exact layout of a real motherboard.</p>
      </div>
      <div className="rounded-xl border border-slate-700 bg-slate-900/60 p-4" aria-live="polite">
        {p ? (
          <div className="anim-up space-y-3 text-sm">
            <div className="flex items-center gap-2">
              <Icon name={p.icon} className="h-6 w-6 text-cyan-300" />
              <h4 className="text-lg font-bold text-white">{p.label}</h4>
            </div>
            <Pill className="border-violet-500/40 text-violet-200">Analogy: {p.analogy}</Pill>
            <p className="text-slate-300">{p.role}</p>
            <div>
              <div className="mb-1 font-semibold text-amber-300">Common problems / symptoms</div>
              <ul className="list-disc space-y-1 pl-5 text-slate-300">
                {p.symptoms.map((s) => <li key={s}>{s}</li>)}
              </ul>
            </div>
            <p className="rounded-lg bg-cyan-500/10 p-2 text-cyan-100"><b>Technician tip:</b> {p.tip}</p>
          </div>
        ) : (
          <div className="flex h-full flex-col items-center justify-center text-center text-slate-400">
            <Icon name="MousePointer2" className="mb-2 h-8 w-8" />
            Pick a component on the left to learn about it.
          </div>
        )}
      </div>
    </div>
  );
}
