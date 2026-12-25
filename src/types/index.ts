// ============================================================
// IT QUEST — core types (content + game state)
// ============================================================

export type WorldId = 'hq' | 'support' | 'network' | 'database' | 'automation' | 'firstday' | 'qa';
export type SkillId = 'professional' | 'troubleshooting' | 'networking' | 'sql' | 'python' | 'qa';

export type CoreSkill = Exclude<SkillId, 'qa'>;

/** Planted defects in the ShopLite demo app (Phase 7: QA). */
export type BugId =
  | 'login-no-error'
  | 'search-case'
  | 'oos-addable'
  | 'cart-total'
  | 'qty-range'
  | 'promo-stack'
  | 'remove-wrong'
  | 'terms-ignored'
  | 'mobile-validation';

// ---------- Rich content blocks ----------
export type Block =
  | { type: 'p'; text: string }
  | { type: 'h'; text: string }
  | { type: 'term'; term: string; def: string }
  | { type: 'list'; items: string[]; ordered?: boolean }
  | { type: 'tip'; text: string; tone?: 'tip' | 'warn' | 'info' }
  | { type: 'code'; code: string; lang?: string }
  | { type: 'compare'; left: { title: string; items: string[] }; right: { title: string; items: string[] } }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'quote'; who: string; text: string };

// ---------- Widgets (interactive simulations / tools) ----------
export type WidgetSpec =
  | { id: 'hardware-explorer' }
  | { id: 'task-manager'; scenario: TaskManagerScenarioId }
  | { id: 'device-manager'; scenario: DeviceScenarioId }
  | { id: 'update-center'; scenario: UpdateScenarioId }
  | { id: 'support-chat'; scenario: ChatScenarioId }
  | { id: 'ticket-triage' }
  | { id: 'network-basics' }
  | { id: 'ip-explorer' }
  | { id: 'dns-dhcp' }
  | { id: 'terminal'; net: NetScenarioId }
  | { id: 'network-builder'; goal?: BuilderGoalId }
  | { id: 'sql-playground'; examples?: string[]; initialQuery?: string }
  | { id: 'python-playground'; starterCode?: string; stdin?: string }
  | { id: 'info-panel'; title: string; blocks: Block[] }
  | { id: 'shoplite'; bugs?: BugId[]; buildPicker?: boolean; startPath?: string }
  | { id: 'bug-hunt'; bugs?: BugId[] }
  | { id: 'test-case-designer' }
  | { id: 'pw-runner'; starter?: string; bugs?: BugId[]; buildPicker?: boolean };

export type TaskManagerScenarioId = 'lesson-basic' | 'memory-hog' | 'disk-startup' | 'final-slow-pc' | 'free';
export type DeviceScenarioId = 'lesson-basic' | 'wifi-driver' | 'audio-missing' | 'printer-rollback' | 'free';
export type UpdateScenarioId = 'lesson-basic' | 'free';
export type ChatScenarioId = 'printer' | 'slow-laptop';
export type NetScenarioId =
  | 'healthy'
  | 'dns-broken'
  | 'dns-fixed'
  | 'dns-typo'
  | 'dhcp-fail'
  | 'dhcp-fixed'
  | 'no-internet-isp'
  | 'wrong-gateway'
  | 'free';
export type BuilderGoalId = 'lan-basic' | 'internet-office' | 'free';

// ---------- Challenges ----------
export interface ChoiceOption {
  id: string;
  text: string;
  correct?: boolean;
  feedback?: string;
}

interface ChallengeBase {
  id: string;
  prompt: string;
  context?: Block[];
  hints: string[];
  concept: string; // concept tag for mastery tracking
  skill: SkillId;
  explanation: string; // shown after solving (WHY it's correct)
}

export type Challenge =
  | (ChallengeBase & { kind: 'choice'; options: ChoiceOption[]; multi?: boolean })
  | (ChallengeBase & { kind: 'order'; items: { id: string; text: string }[] }) // items are in CORRECT order; UI shuffles
  | (ChallengeBase & { kind: 'classify'; categories: string[]; items: { id: string; text: string; category: string }[] })
  | (ChallengeBase & { kind: 'input'; accept: string[]; placeholder?: string; caseSensitive?: boolean })
  | (ChallengeBase & {
      kind: 'sql';
      starter?: string;
      expected: string; // reference query (SELECT) or DML statement
      mode: 'select' | 'dml';
      verify?: string; // for dml: SELECT that checks table state
      orderMatters?: boolean;
      mustInclude?: string[]; // keywords that must be used (e.g., WHERE)
      mustNotInclude?: string[];
    })
  | (ChallengeBase & {
      kind: 'python';
      starter: string;
      tests: { desc: string; code: string }[];
      mustInclude?: string[];
      stdin?: string;
    })
  | (ChallengeBase & {
      kind: 'terminal';
      net: NetScenarioId;
      requiredCommands: { pattern: string; label: string }[]; // regex (case-insensitive)
      question: { prompt: string; options: ChoiceOption[] };
    })
  | (ChallengeBase & {
      kind: 'playwright';
      starter: string;
      mustUse?: { pattern: string; label: string }[]; // regex on the code (comments removed)
      mustNotUse?: { pattern: string; label: string }[];
      minTests?: number;
      catchBugs?: { bugs: BugId[]; label: string; hint: string }[]; // the suite must FAIL on each of these builds
    })
  | (ChallengeBase & {
      kind: 'sim';
      widget: WidgetSpec;
      goalEvent: string; // event that solves the challenge
      wrongEvents?: { event: string; feedback: string }[];
      instructions?: string;
    });

export interface ExplainSpec {
  prompt: string;
  rubric: { concept: string; keywords: string[]; hint: string }[];
  minWords: number;
  passRatio?: number; // default 0.5
  sample: string;
}

// ---------- Lesson ----------
export interface Lesson {
  id: string;
  worldId: WorldId;
  order: number;
  title: string;
  subtitle: string;
  minutes: number;
  xp: number;
  coins: number;
  skill: SkillId;
  scenario: { speaker: string; role: string; text: string; blocks?: Block[] };
  explore: { prompt: string; options: { id: string; text: string; reply: string; correct?: boolean }[] };
  understand: Block[];
  experiment: { intro: string; widget: WidgetSpec; goals: { event: string; label: string }[] };
  challenges: Challenge[];
  explain: ExplainSpec;
  apply: { intro: string; challenge: Challenge };
}

// ---------- Missions / tickets ----------
export interface Evidence {
  id: string;
  label: string;
  icon: string; // lucide icon name key
  relevant: boolean;
  blocks?: Block[];
  widget?: WidgetSpec;
  inspectEvents?: string[]; // for widget evidence: events required to count as inspected
  note?: string; // finding text shown in the notes once inspected
}

export interface UserQuestion {
  id: string;
  q: string;
  answer: string;
  relevant: boolean;
}

export type TicketStage =
  | { type: 'investigate'; title: string; prompt: string; evidence: Evidence[]; questions?: UserQuestion[]; minRelevant: number }
  | { type: 'challenge'; title: string; challenge: Challenge }
  | { type: 'explain'; title: string; spec: ExplainSpec };

export interface Ticket {
  id: string;
  number: string;
  from: { name: string; dept: string; initials: string };
  subject: string;
  report: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  skill: SkillId;
  stages: TicketStage[];
  resolution: string; // summary after the ticket is resolved
}

export interface Mission {
  id: string;
  worldId: WorldId;
  title: string;
  subtitle: string;
  briefing: string;
  xp: number;
  coins: number;
  tickets: Ticket[];
  isFinal?: boolean;
}

// ---------- Lesson Hub / Handbook (reading material) ----------
/** Extra study notes for a lesson: shown as "Deep dive" in the lesson and in the Lesson Hub. */
export interface LessonNotes {
  takeaways: string[];
  blocks: Block[];
}

/** A standalone handbook article for a phase (reference reading, no XP). */
export interface HandbookTopic {
  id: string;
  worldId: WorldId;
  title: string;
  summary: string;
  icon: string;
  minutes: number;
  blocks: Block[];
  check?: { q: string; a: string }[];
}

export interface World {
  id: WorldId;
  phase: number;
  name: string;
  tagline: string;
  role: string;
  description: string;
  icon: string;
  gradient: string; // tailwind classes
  accent: string; // tailwind text color
  skill: SkillId;
  /** Unlocks when this world is done (default: the previous world in the list). */
  requires?: WorldId;
}

// ---------- Results ----------
export interface ChallengeResult {
  challengeId: string;
  concept: string;
  skill: SkillId;
  solved: boolean;
  wrong: number;
  hints: number;
  revealed: boolean;
  score: number; // 0..1
}

export interface ExplainResult {
  score: number;
  passed: boolean;
  covered: string[];
  missing: string[];
  text: string;
}

export interface ActivityResult {
  challenges: ChallengeResult[];
  explains: ExplainResult[];
  score: number; // 0..1
}

// ---------- Game state ----------
export interface CompletionRecord {
  bestScore: number;
  firstCompletedAt: string;
  lastCompletedAt: string;
  times: number;
  xpAwarded: number;
  coinsAwarded: number;
}

export interface DailyMissionState {
  id: string;
  kind: DailyKind;
  title: string;
  target: number;
  progress: number;
  rewardCoins: number;
  rewardXp: number;
  claimed: boolean;
}
export type DailyKind = 'lesson' | 'explain' | 'clean-solve' | 'sql' | 'python' | 'terminal' | 'ticket' | 'playwright';

export interface ActivityLogEntry {
  kind: 'lesson' | 'mission' | 'achievement' | 'daily' | 'level';
  title: string;
  at: string;
  xp: number;
  coins: number;
  refId?: string;
}

export interface FinalReport {
  completedAt: string;
  overall: number;
  ticketScores: { ticketId: string; subject: string; skill: SkillId; score: number }[];
  skillScores: Record<CoreSkill, number>; // the final IT simulation covers the 5 core skills (not QA)
  xpEarned: number;
}

export interface Settings {
  reducedMotion: 'system' | 'on' | 'off';
  freeRoam: boolean;
  fontScale: 'normal' | 'large';
  showCelebrations: boolean;
}

export interface GameState {
  version: number;
  createdAt: string;
  playerName: string;
  avatar: string;
  xp: number;
  coins: number;
  lessons: Record<string, CompletionRecord>;
  missions: Record<string, CompletionRecord>;
  concepts: Record<string, { attempts: number; total: number; skill: SkillId }>; // total = sum of scores
  achievements: Record<string, string>; // id -> unlockedAt
  streak: { current: number; longest: number; lastActive: string | null };
  daily: { date: string; missions: DailyMissionState[]; seen: string[] };
  stats: {
    sqlSuccess: number;
    pythonSuccess: number;
    pythonFixes: number;
    terminalCommands: number;
    commandsUsed: string[];
    explainsPassed: number;
    cleanSolves: number;
    ticketsClosed: number;
    hintsUsed: number;
    perfectLessons: number;
    pwPasses: number; // Playwright-style suites that ran fully green
    bugsReported: number; // verified bug reports in the bug hunt
  };
  log: ActivityLogEntry[];
  finalReport: FinalReport | null;
  owned: string[]; // cosmetic items
  settings: Settings;
}

export interface RewardSummary {
  xp: number;
  coins: number;
  levelUp: number | null;
  achievements: string[];
  newWorld: WorldId | null;
  isReplay: boolean;
  score: number;
}
