import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useGame, overallProgress } from '../hooks/useGame';
import { Button, Card, ProgressBar } from '../components/ui';
import { Icon } from '../components/Icon';
import { useUi } from '../hooks/useUi';
import { ACHIEVEMENTS, AVATARS, levelProgress, levelTitle } from '../data/progression';
import { pct } from '../utils/scoring';

export function ProfilePage() {
  const { state, level, setProfile, buyAvatar, setAvatar } = useGame();
  const ui = useUi();
  const [name, setName] = useState(state.playerName);
  const lp = levelProgress(state.xp);
  const op = overallProgress(state);
  const since = new Date(state.createdAt).toLocaleDateString('en-PH', { year: 'numeric', month: 'long', day: 'numeric' });
  const s = state.stats;

  const save = () => {
    if (!name.trim()) return;
    setProfile(name);
    ui.toast({ tone: 'success', title: 'Profile saved', icon: 'User' });
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <h1 className="text-2xl font-bold text-white sm:text-3xl">Player Profile</h1>
      <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <Card className="space-y-4 p-6 text-center">
          <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-slate-800 text-6xl ring-4 ring-violet-500/50" aria-hidden>{AVATARS.find((a) => a.id === state.avatar)?.emoji ?? '🧑‍💻'}</div>
          <div>
            <div className="text-xl font-bold text-white">{state.playerName || 'Apprentice'}</div>
            <div className="text-sm text-violet-300">Level {level} · {levelTitle(level)}</div>
            <div className="text-xs text-slate-500">Started on {since}</div>
          </div>
          <div>
            <ProgressBar value={lp.ratio} label="Level progress" />
            <div className="mt-1 text-xs text-slate-400">{lp.current}/{lp.needed} XP papuntang Level {level + 1}</div>
          </div>
          <div className="space-y-2 text-left">
            <label htmlFor="pname" className="text-xs font-semibold text-slate-300">Username</label>
            <div className="flex gap-2">
              <input id="pname" value={name} maxLength={24} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && save()} className="min-w-0 flex-1 rounded-xl border border-slate-600 bg-slate-950 px-3 py-2 text-sm focus-ring" />
              <Button onClick={save} disabled={!name.trim() || name.trim() === state.playerName}>Save</Button>
            </div>
          </div>
        </Card>

        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Mini label="Total XP" value={state.xp.toLocaleString()} icon="Zap" />
            <Mini label="Coins" value={String(state.coins)} icon="Coins" />
            <Mini label="Progress" value={pct(op.ratio)} icon="Target" />
            <Mini label="Badges" value={`${Object.keys(state.achievements).length}/${ACHIEVEMENTS.length}`} icon="Award" />
          </div>
          <Card className="p-5">
            <h2 className="mb-3 font-bold text-white">Career stats</h2>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
              <Stat k="Lessons completed" v={Object.keys(state.lessons).length} />
              <Stat k="Missions completed" v={Object.keys(state.missions).length} />
              <Stat k="Tickets closed" v={s.ticketsClosed} />
              <Stat k="SQL queries run" v={s.sqlSuccess} />
              <Stat k="Successful Python runs" v={s.pythonSuccess} />
              <Stat k="Bugs fixed" v={s.pythonFixes} />
              <Stat k="Terminal commands" v={s.terminalCommands} />
              <Stat k="Clean solves (no mistakes/hints)" v={s.cleanSolves} />
              <Stat k="Explanations passed" v={s.explainsPassed} />
              <Stat k="Perfect lessons" v={s.perfectLessons} />
              <Stat k="Longest streak" v={`${state.streak.longest} ${state.streak.longest === 1 ? 'day' : 'days'}`} />
              <Stat k="Hints used" v={s.hintsUsed} />
            </dl>
            <Link to="/report" className="mt-4 inline-flex items-center gap-1 text-sm text-cyan-300 hover:underline focus-ring">View Skills Report <Icon name="ArrowRight" className="h-4 w-4" /></Link>
          </Card>
          <Card className="p-5">
            <h2 className="font-bold text-white">Avatar shop</h2>
            <p className="mb-3 text-xs text-slate-400">Avatars are cosmetic only — spend the coins you earned by learning. No real money is involved.</p>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {AVATARS.map((a) => {
                const owned = a.cost === 0 || state.owned.includes(a.id);
                const active = state.avatar === a.id;
                return (
                  <li key={a.id} className={`rounded-xl border p-3 text-center ${active ? 'border-violet-400 bg-violet-500/15' : 'border-slate-700 bg-slate-900/50'}`}>
                    <div className="text-4xl" aria-hidden>{a.emoji}</div>
                    <div className="mt-1 text-xs font-medium text-slate-200">{a.label}</div>
                    <div className="mt-2">
                      {active ? (
                        <span className="text-xs font-semibold text-violet-300">Equipped</span>
                      ) : owned ? (
                        <Button size="sm" variant="secondary" onClick={() => setAvatar(a.id)}>Use</Button>
                      ) : (
                        <Button
                          size="sm"
                          variant={state.coins >= a.cost ? 'primary' : 'secondary'}
                          disabled={state.coins < a.cost}
                          onClick={() => {
                            if (buyAvatar(a.id)) ui.toast({ tone: 'success', title: `You bought ${a.label}!`, body: `-${a.cost} coins`, icon: 'Coins' });
                          }}
                          icon="Coins"
                        >
                          {a.cost}
                        </Button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Mini({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <Card className="p-4">
      <Icon name={icon} className="h-5 w-5 text-cyan-300" />
      <div className="mt-1 text-xl font-bold text-white">{value}</div>
      <div className="text-xs text-slate-400">{label}</div>
    </Card>
  );
}
function Stat({ k, v }: { k: string; v: number | string }) {
  return (
    <div className="flex justify-between gap-2 border-b border-slate-800 py-1">
      <dt className="text-slate-400">{k}</dt>
      <dd className="font-semibold text-white">{v}</dd>
    </div>
  );
}
