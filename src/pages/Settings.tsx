import { useRef, useState, type ReactNode } from 'react';
import { useGame } from '../hooks/useGame';
import { useUi } from '../hooks/useUi';
import { Button, Card, ConfirmDialog } from '../components/ui';
import { Icon } from '../components/Icon';
import type { Settings } from '../types';

export function SettingsPage() {
  const { state, updateSettings, resetProgress, exportSave, importSave } = useGame();
  const ui = useUi();
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const st = state.settings;

  const download = () => {
    const blob = new Blob([exportSave()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `it-quest-save-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    ui.toast({ tone: 'success', title: 'Save file downloaded', icon: 'Download' });
  };
  const onFile = async (f: File | undefined) => {
    if (!f) return;
    const ok = importSave(await f.text());
    ui.toast(ok ? { tone: 'success', title: 'Progress imported!', icon: 'Upload' } : { tone: 'warn', title: 'Invalid save file', body: 'Make sure you picked an IT Quest save (.json).', icon: 'AlertTriangle' });
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold text-white sm:text-3xl">Settings</h1>

      <Card className="divide-y divide-slate-800 p-0">
        <Row title="Animations / reduced motion" desc="'System' follows your device setting (prefers-reduced-motion).">
          <Segmented<Settings['reducedMotion']>
            label="Reduced motion"
            value={st.reducedMotion}
            options={[{ v: 'system', l: 'System' }, { v: 'on', l: 'Reduce' }, { v: 'off', l: 'Normal' }]}
            onChange={(v) => updateSettings({ reducedMotion: v })}
          />
        </Row>
        <Row title="Text size" desc="Makes the lessons easier to read.">
          <Segmented<Settings['fontScale']> label="Font size" value={st.fontScale} options={[{ v: 'normal', l: 'Normal' }, { v: 'large', l: 'Large' }]} onChange={(v) => updateSettings({ fontScale: v })} />
        </Row>
        <Row title="Celebrations and confetti" desc="A pop-up when you level up, unlock a world, or finish a mission.">
          <Toggle label="Celebrations" on={st.showCelebrations} onChange={(v) => updateSettings({ showCelebrations: v })} />
        </Row>
        <Row title="Free Roam mode" desc="Unlock all worlds and lessons even if the earlier ones are not finished (for review, or if you already know the material). It does not give XP for work you have not done.">
          <Toggle label="Free roam" on={st.freeRoam} onChange={(v) => updateSettings({ freeRoam: v })} />
        </Row>
      </Card>

      <Card className="space-y-3 p-5">
        <h2 className="flex items-center gap-2 font-bold text-white"><Icon name="Download" className="h-5 w-5 text-cyan-300" /> Progress backup</h2>
        <p className="text-sm text-slate-400">Your progress is saved in this browser's <b>localStorage</b>. Export it to keep a backup or to move it to another browser/computer.</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" icon="Download" onClick={download}>Export save (.json)</Button>
          <Button variant="secondary" icon="Upload" onClick={() => fileRef.current?.click()}>Import save</Button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} aria-label="Choose a save file" />
        </div>
      </Card>

      <Card className="space-y-3 p-5">
        <h2 className="flex items-center gap-2 font-bold text-white"><Icon name="ShieldAlert" className="h-5 w-5 text-emerald-300" /> Privacy and how the app works</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-300">
          <li>No account, no server, no tracking. All progress stays in your browser.</li>
          <li><b>SQL:</b> Real SQLite (sql.js / WebAssembly) running in your browser. Your queries never leave your computer.</li>
          <li><b>Python:</b> Real Python (Pyodide / WebAssembly) in a Web Worker in your browser. The Pyodide files are bundled, so no code is sent to any server.</li>
          <li><b>Task Manager, Device Manager, Windows Update, the terminal, and the network tools</b> are only <b>simulations</b>. They do not read or change your real computer or network.</li>
          <li>The explanation checker is rubric-based (key concepts + length), not AI — so it is transparent why an answer passed or not.</li>
        </ul>
      </Card>

      <Card className="space-y-3 border border-rose-500/30 p-5">
        <h2 className="flex items-center gap-2 font-bold text-rose-300"><Icon name="Trash2" className="h-5 w-5" /> Reset progress</h2>
        <p className="text-sm text-slate-400">This erases everything: XP, coins, lessons, missions, achievements, streak, and the final report. It cannot be undone (unless you have an exported backup).</p>
        <Button variant="danger" icon="Trash2" onClick={() => setConfirmReset(true)}>Reset all progress</Button>
      </Card>

      <ConfirmDialog
        open={confirmReset}
        danger
        title="Are you sure you want to reset everything?"
        confirmLabel="Yes, erase everything"
        message={
          <div className="space-y-3">
            <p>You will lose <b>{state.xp} XP</b>, <b>{state.coins} coins</b>, and all the lessons and missions you have finished.</p>
            <label htmlFor="reset-confirm" className="block text-sm">Type <b className="text-rose-300">RESET</b> to confirm:</label>
            <input id="reset-confirm" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} className="w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2 text-sm focus-ring" autoComplete="off" />
          </div>
        }
        onCancel={() => {
          setConfirmReset(false);
          setConfirmText('');
        }}
        onConfirm={() => {
          if (confirmText.trim().toUpperCase() !== 'RESET') {
            ui.toast({ tone: 'warn', title: 'Type RESET first to confirm', icon: 'AlertTriangle' });
            return;
          }
          resetProgress();
          setConfirmReset(false);
          setConfirmText('');
        }}
      />
    </div>
  );
}

function Row({ title, desc, children }: { title: string; desc: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
      <div className="flex-1">
        <div className="font-semibold text-white">{title}</div>
        <div className="text-sm text-slate-400">{desc}</div>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={`relative h-7 w-12 rounded-full transition focus-ring ${on ? 'bg-violet-500' : 'bg-slate-700'}`}>
      <span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${on ? 'left-6' : 'left-1'}`} />
    </button>
  );
}

function Segmented<T extends string>({ value, options, onChange, label }: { value: T; options: { v: T; l: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-xl border border-slate-700 bg-slate-900 p-1">
      {options.map((o) => (
        <button key={o.v} type="button" role="radio" aria-checked={value === o.v} onClick={() => onChange(o.v)} className={`rounded-lg px-3 py-1.5 text-sm font-medium focus-ring ${value === o.v ? 'bg-violet-500 text-white' : 'text-slate-300 hover:text-white'}`}>
          {o.l}
        </button>
      ))}
    </div>
  );
}
