import type { SkillId, World, WorldId } from '../types';

export const WORLDS: World[] = [
  {
    id: 'hq',
    phase: 1,
    name: 'IT Quest HQ',
    tagline: 'Orientation for new apprentices',
    role: 'New IT Apprentice',
    description:
      'Your journey starts here. You will learn how IT Quest works, the mindset of an IT technician, and how to handle your first support ticket.',
    icon: 'Compass',
    gradient: 'from-violet-500/30 via-indigo-500/20 to-cyan-500/10',
    accent: 'text-violet-300',
    skill: 'professional',
  },
  {
    id: 'support',
    phase: 2,
    name: 'IT Support Office',
    tagline: 'Computer Troubleshooting',
    role: 'Junior IT Support Technician',
    description:
      'Hardware, Task Manager, Device Manager, drivers, and Windows updates. You will learn to troubleshoot systematically using realistic office support tickets.',
    icon: 'Wrench',
    gradient: 'from-amber-500/25 via-orange-500/15 to-rose-500/10',
    accent: 'text-amber-300',
    skill: 'troubleshooting',
  },
  {
    id: 'network',
    phase: 3,
    name: 'Network Operations Center',
    tagline: 'Networking',
    role: 'Junior Network Technician',
    description:
      'LAN, WAN, IP addresses, DNS, DHCP, and networking commands. You will use a simulated terminal and network builder to diagnose connection problems.',
    icon: 'Network',
    gradient: 'from-cyan-500/25 via-sky-500/15 to-blue-500/10',
    accent: 'text-cyan-300',
    skill: 'networking',
  },
  {
    id: 'database',
    phase: 4,
    name: 'Database Investigation Lab',
    tagline: 'SQL and Databases',
    role: 'Junior Database Assistant',
    description:
      'Real SQL queries running on a SQLite engine in your browser. SELECT, WHERE, operators, INSERT/UPDATE/DELETE, and table relationships.',
    icon: 'Database',
    gradient: 'from-emerald-500/25 via-teal-500/15 to-cyan-500/10',
    accent: 'text-emerald-300',
    skill: 'sql',
  },
  {
    id: 'automation',
    phase: 5,
    name: 'Automation Workshop',
    tagline: 'Python Programming',
    role: 'Beginner IT Automation Developer',
    description:
      'Real Python running in the browser (Pyodide). Variables, conditions, loops, functions — and you will build your own calculator and automation script.',
    icon: 'Code2',
    gradient: 'from-blue-500/25 via-indigo-500/15 to-violet-500/10',
    accent: 'text-blue-300',
    skill: 'python',
  },
  {
    id: 'firstday',
    phase: 6,
    name: 'Your First Day as an IT Technician',
    tagline: 'Final IT Support Simulation',
    role: 'IT Technician (OJT)',
    description:
      'The final practical assessment. Five support tickets that need troubleshooting, networking, SQL, and Python. At the end, you get your OJT readiness report.',
    icon: 'Trophy',
    gradient: 'from-fuchsia-500/25 via-purple-500/20 to-cyan-500/15',
    accent: 'text-fuchsia-300',
    skill: 'professional',
  },
  {
    id: 'qa',
    phase: 7,
    name: 'QA Testing Lab',
    tagline: 'Manual QA to Playwright Automation',
    role: 'Junior QA Engineer',
    description:
      'A full QA course: test cases, test design, bug hunting and bug reports, Agile QA — then automation with Playwright. You will write real test code that runs against a demo web store and catches real (planted) bugs. Opens after Phase 1, so you can take it alongside the other phases.',
    icon: 'Bug',
    gradient: 'from-rose-500/25 via-pink-500/15 to-violet-500/10',
    accent: 'text-rose-300',
    skill: 'qa',
    requires: 'hq',
  },
];

export const WORLD_MAP: Record<WorldId, World> = Object.fromEntries(WORLDS.map((w) => [w.id, w])) as Record<WorldId, World>;

/** The world that must be finished to unlock `w` (its `requires`, otherwise the previous world). */
export function prerequisiteOf(w: World): World | undefined {
  if (w.requires) return WORLD_MAP[w.requires];
  const idx = WORLDS.findIndex((x) => x.id === w.id);
  return idx > 0 ? WORLDS[idx - 1] : undefined;
}

export const SKILL_LABELS: Record<SkillId, string> = {
  professional: 'Professional Practice',
  troubleshooting: 'Computer Troubleshooting',
  networking: 'Networking',
  sql: 'SQL and Databases',
  python: 'Python Programming',
  qa: 'QA and Test Automation',
};

export const SKILL_COLORS: Record<SkillId, string> = {
  professional: 'from-violet-500 to-fuchsia-400',
  troubleshooting: 'from-amber-500 to-orange-400',
  networking: 'from-cyan-500 to-sky-400',
  sql: 'from-emerald-500 to-teal-400',
  python: 'from-blue-500 to-indigo-400',
  qa: 'from-rose-500 to-pink-400',
};
