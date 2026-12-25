import { useState } from 'react';
import type { BugId } from '../../types';
import { SimBadge } from '../../components/ui';
import { ShopFrame } from './ShopFrame';
import { RC_BUGS } from './shopApp';

/** ShopLite for free exploration / manual test execution. */
export function ShopSandbox({ bugs, buildPicker = false, startPath = '/login', onEvent }: { bugs?: BugId[]; buildPicker?: boolean; startPath?: string; onEvent?: (e: string) => void }) {
  const [build, setBuild] = useState<'stable' | 'rc'>('stable');
  const active = bugs ?? (build === 'rc' ? RC_BUGS : []);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
        <SimBadge label="DEMO APP" />
        <span>ShopLite is a fake online store that runs only in your browser — no real orders, accounts, or payments.</span>
        {buildPicker && !bugs && (
          <label className="ml-auto inline-flex items-center gap-2 text-sm text-slate-300">
            Build:
            <select value={build} onChange={(e) => setBuild(e.target.value as 'stable' | 'rc')} className="rounded-lg border border-slate-600 bg-slate-950 px-2 py-1 text-sm focus-ring">
              <option value="stable">Stable v1.4 (fixed)</option>
              <option value="rc">Release candidate v1.5-rc (has bugs)</option>
            </select>
          </label>
        )}
      </div>
      <ShopFrame bugs={active} startPath={startPath} onEvent={onEvent} height={460} />
    </div>
  );
}
