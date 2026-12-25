import type { DailyKind, GameState } from '../types';

// ---------- Levels ----------
// Total XP needed to REACH level L: 50 * (L-1) * L
// L2 = 100, L3 = 300, L4 = 600, L5 = 1000, L6 = 1500, ...
export function xpForLevel(level: number): number {
  return 50 * (level - 1) * level;
}

export function levelFromXp(xp: number): number {
  let level = 1;
  while (xp >= xpForLevel(level + 1)) level++;
  return level;
}

export function levelProgress(xp: number) {
  const level = levelFromXp(xp);
  const base = xpForLevel(level);
  const next = xpForLevel(level + 1);
  return { level, current: xp - base, needed: next - base, ratio: (xp - base) / (next - base), nextTotal: next };
}

const LEVEL_TITLES = [
  'Trainee',
  'OJT Newbie',
  'IT Apprentice',
  'Help Desk Rookie',
  'Junior Support',
  'Support Technician',
  'Network Explorer',
  'Data Wrangler',
  'Automation Ally',
  'IT Technician',
  'Senior Apprentice',
  'IT Quest Legend',
];
export function levelTitle(level: number): string {
  return LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)];
}

// ---------- Achievements ----------
export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  coins: number;
  tier: 'bronze' | 'silver' | 'gold';
  check: (s: GameState, ctx: AchievementCtx) => boolean;
}
export interface AchievementCtx {
  level: number;
  worldDone: (id: string) => boolean;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first-steps', title: 'First Steps', description: 'Finished your first lesson.', icon: 'Footprints', coins: 20, tier: 'bronze', check: (s) => Object.keys(s.lessons).length >= 1 },
  { id: 'orientation', title: 'Welcome to the Team!', description: 'Finished the IT Quest HQ orientation.', icon: 'Compass', coins: 40, tier: 'bronze', check: (_s, c) => c.worldDone('hq') },
  { id: 'hardware-hero', title: 'Hardware Hero', description: 'Finished the IT Support Office (Phase 2).', icon: 'Cpu', coins: 80, tier: 'silver', check: (_s, c) => c.worldDone('support') },
  { id: 'network-ninja', title: 'Network Ninja', description: 'Finished the Network Operations Center (Phase 3).', icon: 'Network', coins: 80, tier: 'silver', check: (_s, c) => c.worldDone('network') },
  { id: 'sql-detective', title: 'SQL Detective', description: 'Finished the Database Investigation Lab (Phase 4).', icon: 'Database', coins: 80, tier: 'silver', check: (_s, c) => c.worldDone('database') },
  { id: 'py-automator', title: 'Python Automator', description: 'Finished the Automation Workshop (Phase 5).', icon: 'Code2', coins: 80, tier: 'silver', check: (_s, c) => c.worldDone('automation') },
  { id: 'qa-engineer', title: 'QA Engineer', description: 'Finished the QA Testing Lab (Phase 7): manual QA to Playwright.', icon: 'Bug', coins: 120, tier: 'gold', check: (_s, c) => c.worldDone('qa') },
  { id: 'bug-hunter', title: 'Bug Hunter', description: 'Filed 5 verified bug reports.', icon: 'Bug', coins: 50, tier: 'silver', check: (s) => (s.stats.bugsReported ?? 0) >= 5 },
  { id: 'all-green', title: 'All Green', description: '10 Playwright test runs where every test passed.', icon: 'CheckCircle2', coins: 50, tier: 'silver', check: (s) => (s.stats.pwPasses ?? 0) >= 10 },
  { id: 'certified', title: 'OJT Ready Apprentice', description: 'Finished the Final IT Support Simulation.', icon: 'GraduationCap', coins: 200, tier: 'gold', check: (s) => !!s.finalReport },
  { id: 'streak-3', title: 'Keep It Going', description: '3-day learning streak.', icon: 'Flame', coins: 30, tier: 'bronze', check: (s) => s.streak.longest >= 3 },
  { id: 'streak-7', title: 'A Week of Hard Work', description: '7-day learning streak.', icon: 'Flame', coins: 100, tier: 'gold', check: (s) => s.streak.longest >= 7 },
  { id: 'level-5', title: 'Level 5 Reached', description: 'Reached Level 5.', icon: 'Star', coins: 50, tier: 'silver', check: (_s, c) => c.level >= 5 },
  { id: 'level-10', title: 'Level 10 Reached', description: 'Reached Level 10 — an IT Technician now!', icon: 'Crown', coins: 150, tier: 'gold', check: (_s, c) => c.level >= 10 },
  { id: 'no-hint-5', title: 'No Hints, No Problem', description: 'Solved 5 challenges on the first try without hints.', icon: 'Zap', coins: 40, tier: 'bronze', check: (s) => s.stats.cleanSolves >= 5 },
  { id: 'no-hint-25', title: 'Sharp Troubleshooter', description: 'Solved 25 challenges on the first try without hints.', icon: 'Zap', coins: 120, tier: 'gold', check: (s) => s.stats.cleanSolves >= 25 },
  { id: 'explainer', title: 'Clear Explainer', description: '10 explanations that passed the rubric.', icon: 'MessageSquareText', coins: 60, tier: 'silver', check: (s) => s.stats.explainsPassed >= 10 },
  { id: 'query-runner', title: 'Query Runner', description: '25 successful SQL queries.', icon: 'Table', coins: 50, tier: 'silver', check: (s) => s.stats.sqlSuccess >= 25 },
  { id: 'bug-squasher', title: 'Bug Squasher', description: 'Fixed 5 Python errors (ran successfully after an error).', icon: 'Bug', coins: 50, tier: 'silver', check: (s) => s.stats.pythonFixes >= 5 },
  { id: 'terminal-pro', title: 'Terminal Pro', description: 'Used 6 different networking commands.', icon: 'TerminalSquare', coins: 50, tier: 'silver', check: (s) => s.stats.commandsUsed.length >= 6 },
  { id: 'ticket-closer', title: 'Ticket Closer', description: 'Resolved 10 support tickets.', icon: 'Ticket', coins: 70, tier: 'silver', check: (s) => s.stats.ticketsClosed >= 10 },
  { id: 'perfect', title: 'Perfect Run', description: 'Scored 100% on a lesson.', icon: 'BadgeCheck', coins: 40, tier: 'bronze', check: (s) => s.stats.perfectLessons >= 1 },
  { id: 'collector', title: 'Coin Collector', description: 'Earned 500 coins (including coins spent).', icon: 'Coins', coins: 0, tier: 'silver', check: (s) => totalCoinsEarned(s) >= 500 },
];

export function totalCoinsEarned(s: GameState): number {
  const spent = AVATARS.filter((a) => s.owned.includes(a.id)).reduce((a, x) => a + x.cost, 0);
  return s.coins + spent;
}

// ---------- Daily missions ----------
export interface DailyTemplate {
  kind: DailyKind;
  title: string;
  target: number;
  rewardCoins: number;
  rewardXp: number;
}
export const DAILY_TEMPLATES: DailyTemplate[] = [
  { kind: 'lesson', title: 'Finish 1 new lesson', target: 1, rewardCoins: 25, rewardXp: 20 },
  { kind: 'explain', title: 'Pass 2 explanation checks', target: 2, rewardCoins: 20, rewardXp: 15 },
  { kind: 'clean-solve', title: 'Solve 3 challenges on the first try without hints', target: 3, rewardCoins: 20, rewardXp: 15 },
  { kind: 'sql', title: 'Run 5 different successful SQL queries', target: 5, rewardCoins: 15, rewardXp: 10 },
  { kind: 'python', title: 'Run 3 different Python programs without errors', target: 3, rewardCoins: 15, rewardXp: 10 },
  { kind: 'terminal', title: 'Use 4 different terminal commands', target: 4, rewardCoins: 15, rewardXp: 10 },
  { kind: 'ticket', title: 'Resolve 1 support ticket', target: 1, rewardCoins: 25, rewardXp: 20 },
  { kind: 'playwright', title: 'Get 2 different Playwright test files fully green', target: 2, rewardCoins: 15, rewardXp: 10 },
];

// ---------- Cosmetic shop (coins) ----------
export const AVATARS = [
  { id: 'avatar-tech', label: 'Technician', emoji: '🧑‍💻', cost: 0 },
  { id: 'avatar-wrench', label: 'Fixer', emoji: '🛠️', cost: 0 },
  { id: 'avatar-robot', label: 'Bot Builder', emoji: '🤖', cost: 60 },
  { id: 'avatar-ninja', label: 'Network Ninja', emoji: '🥷', cost: 90 },
  { id: 'avatar-detective', label: 'SQL Detective', emoji: '🕵️', cost: 90 },
  { id: 'avatar-snake', label: 'Pythonista', emoji: '🐍', cost: 90 },
  { id: 'avatar-bug', label: 'Bug Hunter', emoji: '🐞', cost: 90 },
  { id: 'avatar-rocket', label: 'Rocket', emoji: '🚀', cost: 150 },
  { id: 'avatar-crown', label: 'Legend', emoji: '👑', cost: 300 },
];
