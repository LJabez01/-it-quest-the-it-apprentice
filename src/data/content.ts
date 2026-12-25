import type { Lesson, Mission, WorldId } from '../types';
import { PHASE1_LESSONS, PHASE1_MISSION } from './content/phase1';
import { PHASE2_LESSONS, PHASE2_MISSION } from './content/phase2';
import { PHASE3_LESSONS, PHASE3_MISSION } from './content/phase3';
import { PHASE4_LESSONS, PHASE4_MISSION } from './content/phase4';
import { PHASE5_LESSONS, PHASE5_MISSION } from './content/phase5';
import { PHASE6_LESSONS, FINAL_MISSION } from './content/phase6';
import { PHASE7_LESSONS, PHASE7_MISSION } from './content/phase7';

export const LESSONS: Lesson[] = [...PHASE1_LESSONS, ...PHASE2_LESSONS, ...PHASE3_LESSONS, ...PHASE4_LESSONS, ...PHASE5_LESSONS, ...PHASE6_LESSONS, ...PHASE7_LESSONS];
export const MISSIONS: Mission[] = [PHASE1_MISSION, PHASE2_MISSION, PHASE3_MISSION, PHASE4_MISSION, PHASE5_MISSION, FINAL_MISSION, PHASE7_MISSION];

export function lessonsOf(w: WorldId): Lesson[] {
  return LESSONS.filter((l) => l.worldId === w).sort((a, b) => a.order - b.order);
}
export function missionOf(w: WorldId): Mission | undefined {
  return MISSIONS.find((m) => m.worldId === w);
}
export function getLesson(id: string): Lesson | undefined {
  return LESSONS.find((l) => l.id === id);
}
export function getMission(id: string): Mission | undefined {
  return MISSIONS.find((m) => m.id === id);
}
