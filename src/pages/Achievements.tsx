import { useGame } from '../hooks/useGame';
import { Card, ProgressBar } from '../components/ui';
import { Icon } from '../components/Icon';
import { ACHIEVEMENTS } from '../data/progression';

const TIER: Record<string, string> = {
  bronze: 'from-amber-700/40 to-orange-900/30 border-amber-700/50 text-amber-300',
  silver: 'from-slate-300/20 to-slate-500/10 border-slate-400/50 text-slate-200',
  gold: 'from-yellow-400/30 to-amber-500/20 border-yellow-400/60 text-yellow-300',
};

export function AchievementsPage() {
  const { state } = useGame();
  const unlocked = ACHIEVEMENTS.filter((a) => state.achievements[a.id]).length;
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold text-white sm:text-3xl">Achievement Collection</h1>
        <p className="text-slate-400">Badges are earned through real progress — not just clicking. Every badge comes with coins.</p>
        <div className="flex max-w-md items-center gap-3">
          <ProgressBar value={unlocked / ACHIEVEMENTS.length} label="Achievements unlocked" />
          <span className="shrink-0 text-sm text-slate-300">{unlocked}/{ACHIEVEMENTS.length}</span>
        </div>
      </header>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {ACHIEVEMENTS.map((a) => {
          const at = state.achievements[a.id];
          return (
            <li key={a.id}>
              <Card className={`h-full p-4 ${at ? `border bg-gradient-to-br ${TIER[a.tier]}` : 'opacity-60'}`}>
                <div className="flex items-start gap-3">
                  <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${at ? 'bg-slate-950/40' : 'bg-slate-800 text-slate-600'}`}>
                    <Icon name={at ? a.icon : 'Lock'} className="h-6 w-6" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-white">{a.title}</div>
                    <div className="text-xs text-slate-300">{a.description}</div>
                    <div className="mt-2 flex flex-wrap gap-2 text-[11px]">
                      <span className="rounded bg-slate-950/40 px-1.5 py-0.5 uppercase tracking-wide text-slate-300">{a.tier}</span>
                      <span className="rounded bg-slate-950/40 px-1.5 py-0.5 text-amber-300">+{a.coins} coins</span>
                    </div>
                    {at && <div className="mt-1 text-[11px] text-slate-400">Unlocked: {new Date(at).toLocaleDateString('en-PH')}</div>}
                  </div>
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
