import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type {
  ActivityResult,
  ChallengeResult,
  CompletionRecord,
  DailyKind,
  DailyMissionState,
  ExplainResult,
  FinalReport,
  GameState,
  Lesson,
  Mission,
  RewardSummary,
  Settings,
  SkillId,
  WorldId,
} from '../types';
import { ACHIEVEMENTS, AVATARS, DAILY_TEMPLATES, levelFromXp, levelTitle } from '../data/progression';
import { WORLDS, WORLD_MAP } from '../data/worlds';
import { LESSONS, MISSIONS, lessonsOf, missionOf } from '../data/content';
import { daysBetween, todayKey } from '../utils/date';
import { hashString, normalize } from '../utils/text';
import { useUi } from './useUi';

const STORAGE_KEY = 'itquest.save.v1';
const VERSION = 1;

function makeDaily(date: string): GameState['daily'] {
  const seed = hashString(date);
  const pool = [...DAILY_TEMPLATES];
  const picks: DailyMissionState[] = [];
  let s = seed;
  // Always 1 learning-based daily (lesson or ticket) + 2 others
  const primary = pool.filter((t) => t.kind === 'lesson' || t.kind === 'ticket');
  const first = primary[s % primary.length];
  picks.push({ id: `${date}-${first.kind}`, ...first, progress: 0, claimed: false });
  const rest = pool.filter((t) => t.kind !== first.kind);
  while (picks.length < 3 && rest.length) {
    s = (s * 1103515245 + 12345) >>> 0;
    const t = rest.splice(s % rest.length, 1)[0];
    picks.push({ id: `${date}-${t.kind}`, ...t, progress: 0, claimed: false });
  }
  return { date, missions: picks, seen: [] };
}

export function initialState(): GameState {
  const now = new Date().toISOString();
  return {
    version: VERSION,
    createdAt: now,
    playerName: '',
    avatar: 'avatar-tech',
    xp: 0,
    coins: 0,
    lessons: {},
    missions: {},
    concepts: {},
    achievements: {},
    streak: { current: 0, longest: 0, lastActive: null },
    daily: makeDaily(todayKey()),
    stats: {
      sqlSuccess: 0,
      pythonSuccess: 0,
      pythonFixes: 0,
      terminalCommands: 0,
      commandsUsed: [],
      explainsPassed: 0,
      cleanSolves: 0,
      ticketsClosed: 0,
      hintsUsed: 0,
      perfectLessons: 0,
      pwPasses: 0,
      bugsReported: 0,
    },
    log: [],
    finalReport: null,
    owned: ['avatar-tech', 'avatar-wrench'],
    settings: { reducedMotion: 'system', freeRoam: false, fontScale: 'normal', showCelebrations: true },
  };
}

function load(): GameState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState();
    const parsed = JSON.parse(raw) as Partial<GameState>;
    const base = initialState();
    const merged: GameState = {
      ...base,
      ...parsed,
      stats: { ...base.stats, ...(parsed.stats ?? {}) },
      settings: { ...base.settings, ...(parsed.settings ?? {}) },
      streak: { ...base.streak, ...(parsed.streak ?? {}) },
    };
    if (!merged.daily || merged.daily.date !== todayKey()) merged.daily = makeDaily(todayKey());
    return merged;
  } catch {
    return initialState();
  }
}

// ---------- derived helpers (pure) ----------
export function isLessonDone(s: GameState, id: string) {
  return !!s.lessons[id];
}
export function isWorldDone(s: GameState, w: WorldId) {
  const m = missionOf(w);
  return lessonsOf(w).every((l) => s.lessons[l.id]) && (!m || !!s.missions[m.id]);
}
export function worldProgress(s: GameState, w: WorldId) {
  const ls = lessonsOf(w);
  const m = missionOf(w);
  const total = ls.length + (m ? 1 : 0);
  const done = ls.filter((l) => s.lessons[l.id]).length + (m && s.missions[m.id] ? 1 : 0);
  return { done, total, ratio: total ? done / total : 0 };
}
export function isWorldUnlocked(s: GameState, w: WorldId) {
  if (s.settings.freeRoam) return true;
  const idx = WORLDS.findIndex((x) => x.id === w);
  if (idx <= 0) return true;
  const req = WORLDS[idx].requires;
  return isWorldDone(s, req ?? WORLDS[idx - 1].id);
}
export function isLessonUnlocked(s: GameState, lesson: Lesson) {
  if (!isWorldUnlocked(s, lesson.worldId)) return false;
  if (s.settings.freeRoam) return true;
  const ls = lessonsOf(lesson.worldId);
  const idx = ls.findIndex((l) => l.id === lesson.id);
  return idx <= 0 || !!s.lessons[ls[idx - 1].id];
}
export function isMissionUnlocked(s: GameState, m: Mission) {
  if (!isWorldUnlocked(s, m.worldId)) return false;
  if (s.settings.freeRoam) return true;
  return lessonsOf(m.worldId).every((l) => s.lessons[l.id]);
}
export function skillMastery(s: GameState): Record<SkillId, number | null> {
  const acc: Record<SkillId, { a: number; t: number }> = {
    professional: { a: 0, t: 0 },
    troubleshooting: { a: 0, t: 0 },
    networking: { a: 0, t: 0 },
    sql: { a: 0, t: 0 },
    python: { a: 0, t: 0 },
    qa: { a: 0, t: 0 },
  };
  for (const c of Object.values(s.concepts)) {
    acc[c.skill].a += c.attempts;
    acc[c.skill].t += c.total;
  }
  const out = {} as Record<SkillId, number | null>;
  (Object.keys(acc) as SkillId[]).forEach((k) => (out[k] = acc[k].a ? acc[k].t / acc[k].a : null));
  return out;
}
export function nextActivity(s: GameState): { kind: 'lesson'; lesson: Lesson } | { kind: 'mission'; mission: Mission } | null {
  for (const w of WORLDS) {
    if (!isWorldUnlocked(s, w.id)) continue;
    for (const l of lessonsOf(w.id)) if (!s.lessons[l.id] && isLessonUnlocked(s, l)) return { kind: 'lesson', lesson: l };
    const m = missionOf(w.id);
    if (m && !s.missions[m.id] && isMissionUnlocked(s, m)) return { kind: 'mission', mission: m };
  }
  return null;
}
export function overallProgress(s: GameState) {
  const total = LESSONS.length + MISSIONS.length;
  const done = Object.keys(s.lessons).filter((id) => LESSONS.some((l) => l.id === id)).length + Object.keys(s.missions).filter((id) => MISSIONS.some((m) => m.id === id)).length;
  return { done, total, ratio: total ? done / total : 0 };
}

// ---------- context ----------
interface GameCtx {
  state: GameState;
  level: number;
  setProfile: (name: string, avatar?: string) => void;
  recordChallenge: (r: ChallengeResult) => void;
  recordExplain: (r: ExplainResult) => void;
  recordSql: (query: string) => void;
  recordPython: (code: string, ok: boolean) => void;
  recordCommand: (cmd: string) => void;
  recordPlaywright: (code: string, passed: boolean) => void;
  recordBugReport: () => void;
  completeLesson: (lesson: Lesson, result: ActivityResult) => RewardSummary;
  completeMission: (mission: Mission, result: ActivityResult, finalReport?: Omit<FinalReport, 'xpEarned' | 'completedAt'>) => RewardSummary;
  claimDaily: (id: string) => void;
  buyAvatar: (id: string) => boolean;
  setAvatar: (id: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  resetProgress: () => void;
  exportSave: () => string;
  importSave: (json: string) => boolean;
}

const Ctx = createContext<GameCtx | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const ui = useUi();
  const [state, setState] = useState<GameState>(load);
  const ref = useRef(state);
  const lastPyError = useRef(false);

  // persist
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked — ignore */
    }
  }, [state]);

  // roll over daily missions when the day changes while the app is open
  useEffect(() => {
    const t = window.setInterval(() => {
      if (ref.current.daily.date !== todayKey()) commit({ ...ref.current, daily: makeDaily(todayKey()) });
    }, 60_000);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const commit = useCallback((next: GameState) => {
    ref.current = next;
    setState(next);
  }, []);

  /** Applies achievements and level-up notifications. */
  const finalize = useCallback(
    (prev: GameState, next: GameState, opts: { silentAchievements?: boolean } = {}) => {
      const unlocked: string[] = [];
      let s = next;
      // repeat because coins from one achievement can unlock others
      for (let pass = 0; pass < 3; pass++) {
        const ctx = { level: levelFromXp(s.xp), worldDone: (id: string) => isWorldDone(s, id as WorldId) };
        let changed = false;
        for (const a of ACHIEVEMENTS) {
          if (s.achievements[a.id]) continue;
          if (a.check(s, ctx)) {
            const at = new Date().toISOString();
            s = {
              ...s,
              coins: s.coins + a.coins,
              achievements: { ...s.achievements, [a.id]: at },
              log: [{ kind: 'achievement' as const, title: a.title, at, xp: 0, coins: a.coins, refId: a.id }, ...s.log].slice(0, 80),
            };
            unlocked.push(a.id);
            changed = true;
          }
        }
        if (!changed) break;
      }
      const prevLevel = levelFromXp(prev.xp);
      const newLevel = levelFromXp(s.xp);
      if (newLevel > prevLevel) {
        s = { ...s, log: [{ kind: 'level' as const, title: `Level ${newLevel} — ${levelTitle(newLevel)}`, at: new Date().toISOString(), xp: 0, coins: 0 }, ...s.log].slice(0, 80) };
      }
      commit(s);
      if (!opts.silentAchievements) {
        for (const id of unlocked) {
          const a = ACHIEVEMENTS.find((x) => x.id === id)!;
          ui.toast({ tone: 'achievement', title: `Achievement unlocked: ${a.title}`, body: `${a.description}${a.coins ? ` (+${a.coins} coins)` : ''}`, icon: a.icon });
        }
      }
      return { unlocked, levelUp: newLevel > prevLevel ? newLevel : null, state: s };
    },
    [commit, ui],
  );

  /** Streak update — called on any real learning activity. */
  const touchStreak = (s: GameState): GameState => {
    const today = todayKey();
    const last = s.streak.lastActive;
    if (last === today) return s;
    let current = 1;
    if (last && daysBetween(last, today) === 1) current = s.streak.current + 1;
    return { ...s, streak: { current, longest: Math.max(s.streak.longest, current), lastActive: today } };
  };

  /** Daily mission progress. The `key` is for distinct counting (e.g. different queries). */
  const bumpDaily = (s: GameState, kind: DailyKind, key?: string): GameState => {
    let daily = s.daily.date === todayKey() ? s.daily : makeDaily(todayKey());
    if (key) {
      const k = `${kind}:${key}`;
      if (daily.seen.includes(k)) return { ...s, daily };
      daily = { ...daily, seen: [...daily.seen, k].slice(-300) };
    }
    const missions = daily.missions.map((m) => {
      if (m.kind !== kind || m.progress >= m.target) return m;
      const progress = m.progress + 1;
      if (progress >= m.target) ui.toast({ tone: 'info', title: 'Daily mission complete!', body: `${m.title} — claim the reward on the Dashboard.`, icon: 'CalendarCheck' });
      return { ...m, progress };
    });
    return { ...s, daily: { ...daily, missions } };
  };

  const recordChallenge = useCallback(
    (r: ChallengeResult) => {
      const prev = ref.current;
      let s = touchStreak(prev);
      const c = s.concepts[r.concept] ?? { attempts: 0, total: 0, skill: r.skill };
      s = {
        ...s,
        concepts: { ...s.concepts, [r.concept]: { attempts: c.attempts + 1, total: c.total + r.score, skill: r.skill } },
        stats: {
          ...s.stats,
          hintsUsed: s.stats.hintsUsed + r.hints,
          cleanSolves: s.stats.cleanSolves + (r.solved && r.wrong === 0 && r.hints === 0 && !r.revealed ? 1 : 0),
        },
      };
      if (r.solved && r.wrong === 0 && r.hints === 0 && !r.revealed) s = bumpDaily(s, 'clean-solve');
      finalize(prev, s);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [finalize],
  );

  const recordExplain = useCallback(
    (r: ExplainResult) => {
      const prev = ref.current;
      let s = touchStreak(prev);
      if (r.passed) {
        s = { ...s, stats: { ...s.stats, explainsPassed: s.stats.explainsPassed + 1 } };
        s = bumpDaily(s, 'explain');
      }
      finalize(prev, s);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [finalize],
  );

  const recordSql = useCallback(
    (query: string) => {
      const prev = ref.current;
      let s = { ...prev, stats: { ...prev.stats, sqlSuccess: prev.stats.sqlSuccess + 1 } };
      s = bumpDaily(s, 'sql', normalize(query).replace(/;$/, ''));
      finalize(prev, s);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [finalize],
  );

  const recordPython = useCallback(
    (code: string, ok: boolean) => {
      const prev = ref.current;
      if (!ok) {
        lastPyError.current = true;
        return;
      }
      const fixed = lastPyError.current;
      lastPyError.current = false;
      let s = { ...prev, stats: { ...prev.stats, pythonSuccess: prev.stats.pythonSuccess + 1, pythonFixes: prev.stats.pythonFixes + (fixed ? 1 : 0) } };
      s = bumpDaily(s, 'python', String(hashString(code.replace(/\s+/g, ' '))));
      finalize(prev, s);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [finalize],
  );

  const recordCommand = useCallback(
    (cmd: string) => {
      const prev = ref.current;
      const base = normalize(cmd).split(' ').slice(0, 2).join(' ').replace(/\s+-n.*$/, '');
      const root = base.startsWith('ipconfig') ? base : base.split(' ')[0];
      const used = prev.stats.commandsUsed.includes(root) ? prev.stats.commandsUsed : [...prev.stats.commandsUsed, root];
      let s = { ...prev, stats: { ...prev.stats, terminalCommands: prev.stats.terminalCommands + 1, commandsUsed: used } };
      s = bumpDaily(s, 'terminal', root);
      finalize(prev, s);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [finalize],
  );

  const recordPlaywright = useCallback(
    (code: string, passed: boolean) => {
      if (!passed) return;
      const prev = ref.current;
      let s = { ...prev, stats: { ...prev.stats, pwPasses: (prev.stats.pwPasses ?? 0) + 1 } };
      s = bumpDaily(s, 'playwright', String(hashString(code.replace(/\s+/g, ' '))));
      finalize(prev, s);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [finalize],
  );

  const recordBugReport = useCallback(
    () => {
      const prev = ref.current;
      const s = touchStreak({ ...prev, stats: { ...prev.stats, bugsReported: (prev.stats.bugsReported ?? 0) + 1 } });
      finalize(prev, s);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [finalize],
  );

  const award = (
    prev: GameState,
    bucket: 'lessons' | 'missions',
    id: string,
    title: string,
    baseXp: number,
    baseCoins: number,
    score: number,
  ): { s: GameState; xp: number; coins: number; isReplay: boolean } => {
    const rec: CompletionRecord | undefined = prev[bucket][id];
    const clamped = Math.max(0.3, Math.min(1, score));
    const earnedXp = Math.round(baseXp * clamped);
    const earnedCoins = Math.round(baseCoins * clamped);
    // ANTI-FARMING: XP/coins only for IMPROVING the best score. No XP for repeated replays.
    const xp = Math.max(0, earnedXp - (rec?.xpAwarded ?? 0));
    const coins = Math.max(0, earnedCoins - (rec?.coinsAwarded ?? 0));
    const now = new Date().toISOString();
    const nextRec: CompletionRecord = {
      bestScore: Math.max(rec?.bestScore ?? 0, score),
      firstCompletedAt: rec?.firstCompletedAt ?? now,
      lastCompletedAt: now,
      times: (rec?.times ?? 0) + 1,
      xpAwarded: (rec?.xpAwarded ?? 0) + xp,
      coinsAwarded: (rec?.coinsAwarded ?? 0) + coins,
    };
    let s: GameState = {
      ...prev,
      xp: prev.xp + xp,
      coins: prev.coins + coins,
      [bucket]: { ...prev[bucket], [id]: nextRec },
      log: [{ kind: bucket === 'lessons' ? ('lesson' as const) : ('mission' as const), title, at: now, xp, coins, refId: id }, ...prev.log].slice(0, 80),
    };
    s = touchStreak(s);
    return { s, xp, coins, isReplay: !!rec };
  };

  const worldUnlockedBy = (before: GameState, after: GameState): WorldId | null => {
    for (const w of WORLDS) if (!isWorldUnlocked(before, w.id) && isWorldUnlocked(after, w.id)) return w.id;
    return null;
  };

  const completeLesson = useCallback(
    (lesson: Lesson, result: ActivityResult): RewardSummary => {
      const prev = ref.current;
      const { s: s1, xp, coins, isReplay } = award(prev, 'lessons', lesson.id, lesson.title, lesson.xp, lesson.coins, result.score);
      let s = s1;
      if (result.score >= 0.999) s = { ...s, stats: { ...s.stats, perfectLessons: s.stats.perfectLessons + 1 } };
      if (!isReplay) s = bumpDaily(s, 'lesson');
      const fin = finalize(prev, s);
      const newWorld = worldUnlockedBy(prev, fin.state);
      if (newWorld) ui.celebrate({ kind: 'world', title: `New World Unlocked: ${WORLD_MAP[newWorld].name}`, body: WORLD_MAP[newWorld].description, icon: WORLD_MAP[newWorld].icon });
      if (fin.levelUp) ui.celebrate({ kind: 'level', title: `Level Up! Level ${fin.levelUp}`, body: `New rank: ${levelTitle(fin.levelUp)}. Keep it up!`, icon: 'Star' });
      return { xp, coins, levelUp: fin.levelUp, achievements: fin.unlocked, newWorld, isReplay, score: result.score };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [finalize, ui],
  );

  const completeMission = useCallback(
    (mission: Mission, result: ActivityResult, finalReport?: Omit<FinalReport, 'xpEarned' | 'completedAt'>): RewardSummary => {
      const prev = ref.current;
      const { s: s1, xp, coins, isReplay } = award(prev, 'missions', mission.id, mission.title, mission.xp, mission.coins, result.score);
      let s: GameState = { ...s1, stats: { ...s1.stats, ticketsClosed: s1.stats.ticketsClosed + mission.tickets.length } };
      for (let i = 0; i < mission.tickets.length; i++) s = bumpDaily(s, 'ticket');
      if (finalReport) {
        const keepBest = prev.finalReport && prev.finalReport.overall > finalReport.overall;
        if (!keepBest) s = { ...s, finalReport: { ...finalReport, completedAt: new Date().toISOString(), xpEarned: s.xp } };
      }
      const fin = finalize(prev, s);
      const newWorld = worldUnlockedBy(prev, fin.state);
      if (newWorld) ui.celebrate({ kind: 'world', title: `New World Unlocked: ${WORLD_MAP[newWorld].name}`, body: WORLD_MAP[newWorld].description, icon: WORLD_MAP[newWorld].icon });
      if (fin.levelUp) ui.celebrate({ kind: 'level', title: `Level Up! Level ${fin.levelUp}`, body: `New rank: ${levelTitle(fin.levelUp)}. Keep it up!`, icon: 'Star' });
      if (!isReplay) ui.celebrate({ kind: 'milestone', title: `${WORLD_MAP[mission.worldId].name} — Completed!`, body: `You finished the final mission of Phase ${WORLD_MAP[mission.worldId].phase}. We are proud of you, apprentice!`, icon: 'Trophy' });
      return { xp, coins, levelUp: fin.levelUp, achievements: fin.unlocked, newWorld, isReplay, score: result.score };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [finalize, ui],
  );

  const claimDaily = useCallback(
    (id: string) => {
      const prev = ref.current;
      const m = prev.daily.missions.find((x) => x.id === id);
      if (!m || m.claimed || m.progress < m.target) return;
      const now = new Date().toISOString();
      const s: GameState = {
        ...prev,
        xp: prev.xp + m.rewardXp,
        coins: prev.coins + m.rewardCoins,
        daily: { ...prev.daily, missions: prev.daily.missions.map((x) => (x.id === id ? { ...x, claimed: true } : x)) },
        log: [{ kind: 'daily' as const, title: `Daily: ${m.title}`, at: now, xp: m.rewardXp, coins: m.rewardCoins }, ...prev.log].slice(0, 80),
      };
      const fin = finalize(prev, s);
      ui.toast({ tone: 'success', title: 'Reward claimed!', body: `+${m.rewardXp} XP, +${m.rewardCoins} coins`, icon: 'Gift' });
      if (fin.levelUp) ui.celebrate({ kind: 'level', title: `Level Up! Level ${fin.levelUp}`, body: `New rank: ${levelTitle(fin.levelUp)}.`, icon: 'Star' });
    },
    [finalize, ui],
  );

  const setProfile = useCallback(
    (name: string, avatar?: string) => {
      commit({ ...ref.current, playerName: name.trim().slice(0, 24), avatar: avatar ?? ref.current.avatar });
    },
    [commit],
  );

  const buyAvatar = useCallback(
    (id: string) => {
      const a = AVATARS.find((x) => x.id === id);
      const s = ref.current;
      if (!a || s.owned.includes(id) || s.coins < a.cost) return false;
      commit({ ...s, coins: s.coins - a.cost, owned: [...s.owned, id], avatar: id, log: [{ kind: 'daily' as const, title: `Bought: ${a.label} avatar`, at: new Date().toISOString(), xp: 0, coins: -a.cost }, ...s.log].slice(0, 80) });
      ui.toast({ tone: 'success', title: 'New avatar!', body: `${a.emoji} ${a.label} — equipped.` });
      return true;
    },
    [commit, ui],
  );

  const setAvatar = useCallback(
    (id: string) => {
      if (!ref.current.owned.includes(id)) return;
      commit({ ...ref.current, avatar: id });
    },
    [commit],
  );

  const updateSettings = useCallback((patch: Partial<Settings>) => commit({ ...ref.current, settings: { ...ref.current.settings, ...patch } }), [commit]);

  const resetProgress = useCallback(() => {
    const fresh = initialState();
    commit(fresh);
    ui.toast({ tone: 'warn', title: 'Progress reset', body: 'Fresh start! Begin your journey again at IT Quest HQ.' });
  }, [commit, ui]);

  const exportSave = useCallback(() => JSON.stringify(ref.current, null, 2), []);
  const importSave = useCallback(
    (json: string) => {
      try {
        const parsed = JSON.parse(json) as GameState;
        if (typeof parsed !== 'object' || typeof parsed.xp !== 'number' || !parsed.lessons) return false;
        const base = initialState();
        commit({ ...base, ...parsed, stats: { ...base.stats, ...parsed.stats }, settings: { ...base.settings, ...parsed.settings } });
        return true;
      } catch {
        return false;
      }
    },
    [commit],
  );

  const level = levelFromXp(state.xp);
  const value = useMemo<GameCtx>(
    () => ({ state, level, setProfile, recordChallenge, recordExplain, recordSql, recordPython, recordCommand, recordPlaywright, recordBugReport, completeLesson, completeMission, claimDaily, buyAvatar, setAvatar, updateSettings, resetProgress, exportSave, importSave }),
    [state, level, setProfile, recordChallenge, recordExplain, recordSql, recordPython, recordCommand, recordPlaywright, recordBugReport, completeLesson, completeMission, claimDaily, buyAvatar, setAvatar, updateSettings, resetProgress, exportSave, importSave],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useGame() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useGame must be inside GameProvider');
  return c;
}

/** Optional — for widgets that can be used outside GameProvider. */
export function useGameOptional() {
  return useContext(Ctx);
}
