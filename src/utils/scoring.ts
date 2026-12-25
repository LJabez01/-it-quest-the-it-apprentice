import type { ChallengeResult, ExplainResult } from '../types';

/** Score for one challenge based on mistakes and hints. Revealed = low but not zero. */
export function challengeScore(wrong: number, hints: number, revealed: boolean): number {
  if (revealed) return 0.2;
  return Math.max(0.35, 1 - wrong * 0.2 - hints * 0.1);
}

export function activityScore(challenges: ChallengeResult[], explains: ExplainResult[]): number {
  const parts: number[] = [...challenges.map((c) => c.score), ...explains.map((e) => e.score)];
  if (!parts.length) return 1;
  return parts.reduce((a, b) => a + b, 0) / parts.length;
}

export function pct(n: number): string {
  return `${Math.round(n * 100)}%`;
}
