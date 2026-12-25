import { useState } from 'react';
import { useGame } from '../hooks/useGame';
import { AVATARS } from '../data/progression';
import { Button, Modal } from './ui';

/** First launch: name and avatar. */
export function Onboarding() {
  const { state, setProfile } = useGame();
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState('avatar-tech');
  const [dismissed, setDismissed] = useState(false);
  const open = !state.playerName && !dismissed;
  const free = AVATARS.filter((a) => a.cost === 0);
  const start = () => {
    setProfile(name.trim() || 'Apprentice', avatar);
    setDismissed(true);
  };
  return (
    <Modal open={open} onClose={start} title="Welcome to IT QUEST: The IT Apprentice!">
      <div className="space-y-4 text-sm text-slate-300">
        <p>
          You are the new <b className="text-white">IT apprentice</b> at Bayanihan Corp. Across 7 phases you will learn troubleshooting, networking, SQL, Python, and QA testing with Playwright — by <b>doing</b>, not by memorizing.
        </p>
        <div>
          <label htmlFor="onb-name" className="mb-1 block font-semibold text-slate-200">What should we call you?</label>
          <input
            id="onb-name"
            value={name}
            maxLength={24}
            autoFocus
            placeholder="E.g. Juan, Maria, or your gamer tag"
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && start()}
            className="w-full rounded-xl border border-slate-600 bg-slate-950 px-3 py-2 focus-ring"
          />
        </div>
        <div>
          <div className="mb-1 font-semibold text-slate-200">Choose an avatar</div>
          <div className="flex gap-2" role="radiogroup" aria-label="Avatar">
            {free.map((a) => (
              <button key={a.id} type="button" role="radio" aria-checked={avatar === a.id} aria-label={a.label} onClick={() => setAvatar(a.id)} className={`flex h-14 w-14 items-center justify-center rounded-2xl text-3xl focus-ring ${avatar === a.id ? 'bg-violet-500/30 ring-2 ring-violet-400' : 'bg-slate-800'}`}>
                {a.emoji}
              </button>
            ))}
          </div>
          <p className="mt-1 text-xs text-slate-500">More avatars can be bought with the coins you earn while learning.</p>
        </div>
        <p className="rounded-lg bg-slate-800/70 p-3 text-xs text-slate-400">🔒 Your progress is saved only in this browser. No account or server needed.</p>
        <div className="flex justify-end">
          <Button size="lg" iconRight="ArrowRight" onClick={start}>Start the apprenticeship</Button>
        </div>
      </div>
    </Modal>
  );
}
