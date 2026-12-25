// Text helpers: normalization + rubric-based explanation checking.
import type { ExplainResult, ExplainSpec } from '../types';

export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function containsKeyword(text: string, keyword: string): boolean {
  const t = normalize(text);
  const k = normalize(keyword);
  if (!k) return false;
  if (k.length <= 3) return new RegExp(`(^|[^a-z0-9])${escapeRe(k)}([^a-z0-9]|$)`).test(t);
  return t.includes(k);
}

export function wordCount(s: string): number {
  return s.trim().split(/\s+/).filter(Boolean).length;
}

/**
 * Transparent, rubric-based checking of open-ended explanations.
 * This is not AI — it checks whether you mentioned the key concepts
 * and whether your explanation is long enough.
 */
export function evaluateExplanation(spec: ExplainSpec, text: string): ExplainResult {
  const covered: string[] = [];
  const missing: string[] = [];
  for (const r of spec.rubric) {
    if (r.keywords.some((k) => containsKeyword(text, k))) covered.push(r.concept);
    else missing.push(r.concept);
  }
  const ratio = spec.rubric.length ? covered.length / spec.rubric.length : 1;
  const words = wordCount(text);
  const enoughWords = words >= spec.minWords;
  const passRatio = spec.passRatio ?? 0.5;
  const passed = enoughWords && ratio >= passRatio - 1e-9;
  const lengthFactor = enoughWords ? 1 : Math.max(0.3, words / spec.minWords);
  return { score: Math.min(1, ratio * lengthFactor), passed, covered, missing, text };
}

export function shuffle<T>(arr: T[], seed = Date.now()): T[] {
  const a = [...arr];
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Shuffle that is guaranteed to differ from the original order (for order challenges). */
export function shuffleDifferent<T>(arr: T[], seed: number): T[] {
  if (arr.length < 2) return [...arr];
  let out = shuffle(arr, seed);
  let tries = 0;
  while (out.every((v, i) => v === arr[i]) && tries < 10) {
    out = shuffle(arr, seed + ++tries * 7919);
  }
  return out;
}

export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
