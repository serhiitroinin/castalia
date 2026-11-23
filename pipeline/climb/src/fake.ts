import { categories, OURS, type Scores } from './config.js';
import type { L2Manifest, L3Key } from './judging.js';
import type { L2Verdict, L3Verdict } from './schema.js';
import { hashSeed } from './shuffle.js';

/**
 * Synthetic judges for dry runs and tests. NOT a judge: verdicts are generated from the key, so they
 * are never blind. Our entry's quality rises with the round so the loop has something to climb.
 */

function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (x: number): number => Math.round(Math.min(10, Math.max(0, x)) * 10) / 10;

function scoresAround(base: number, r: () => number, spread = 0.8): Scores {
  return Object.fromEntries(categories.map((c) => [c, clamp(base + (r() - 0.5) * 2 * spread)])) as Scores;
}

/** Our base quality for an icon in a round: 6.2–7.4 in round 1, +0.8 per round. */
export const fakeQuality = (icon: string, round: number): number => 6.2 + (hashSeed(icon) % 13) / 10 + 0.8 * (round - 1);

const ISSUES = [
  { part: 'general', issue: 'Optical weight sits low; the drawing feels bottom-heavy at 16px.', fix: 'Raise the main shape by 0.5 units and trim the base stroke.' },
  { part: 'general', issue: 'Inner detail merges with the outline at 16px in the dark theme.', fix: 'Widen the gap between inner detail and outline to at least 1.5 units.' },
  { part: 'general', issue: 'Corner radii look inconsistent with the neighbours.', fix: 'Use the outer radius on the container and the inner radius on details.' },
];

function feedbackFor(parts: readonly string[], r: () => number, n: number): { part: string; issue: string; fix: string }[] {
  return Array.from({ length: n }, (_, i) => {
    const base = ISSUES[(i + Math.floor(r() * ISSUES.length)) % ISSUES.length]!;
    const part = parts.length && r() < 0.7 ? parts[Math.floor(r() * parts.length)]! : base.part;
    return { ...base, part };
  });
}

export function fakeL2Verdict(manifest: L2Manifest, judge: string, round: number): L2Verdict {
  const r = rng(hashSeed(`${judge}/l2/${round}`));
  return {
    level: 'l2',
    judge,
    icons: manifest.icons.map((icon) => ({
      icon,
      scores: scoresAround(fakeQuality(icon, round) + 0.6, r, 0.6),
      feedback: feedbackFor(manifest.parts[icon] ?? [], r, 2),
    })),
  };
}

export function fakeL3Verdict(key: L3Key, judge: string, round: number, parts: Readonly<Record<string, readonly string[]>> = {}): L3Verdict {
  const r = rng(hashSeed(`${judge}/l3/${round}`));
  return {
    level: 'l3',
    judge,
    arenas: Object.entries(key.arenas).map(([arena, k]) => {
      const letters = Object.keys(k.key).sort();
      const quality: Record<string, number> = {};
      const scores: Record<string, Scores> = {};
      for (const l of letters) {
        const ours = k.key[l] === OURS;
        const q = ours ? fakeQuality(arena, round) + (r() - 0.5) * 0.6 : 7.4 + r() * 1.2;
        scores[l] = scoresAround(q, r, ours ? 0.5 : 0.8);
        quality[l] = Object.values(scores[l]!).reduce((a, b) => a + b, 0) / categories.length;
      }
      const ranking = [...letters].sort((a, b) => quality[b]! - quality[a]!);
      const feedback = letters.flatMap((l) =>
        feedbackFor(k.key[l] === OURS ? (parts[arena] ?? []) : [], r, 1 + Math.floor(r() * 2)).map((f) => ({ entry: l, ...f, part: f.part.replace(/-/g, ' ') })),
      );
      return { arena, ranking, scores, feedback };
    }),
  };
}
