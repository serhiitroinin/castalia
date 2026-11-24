import { categories, leanRule, OURS, passRule, plateauRule, relativeRule, type Category, type Scores } from './config.js';
import { formatZodError, l2VerdictSchema, l3VerdictSchema, type L2Verdict, type L3Verdict } from './schema.js';

export type Level = 'l2' | 'l3';

export interface RawFeedback {
  readonly part: string;
  readonly issue: string;
  readonly fix: string;
}

/** One judge's unblinded verdict on one of our icons. */
export interface Judgement {
  readonly icon: string;
  readonly judge: string;
  readonly level: Level;
  /** Rank of our entry in the arena (1 = best); null at L2 or for a no-reference arena. */
  readonly rank: number | null;
  readonly entrants: number;
  readonly scores: Scores;
  readonly feedback: readonly RawFeedback[];
  /** L3 only: how the judge ranked/scored the other entries (unblinded, for the report). */
  readonly competitors?: readonly { source: string; rank: number; scores: Scores }[];
}

/** What the L2 packet contained (kept outside the packet). */
export interface L2Manifest {
  readonly level: 'l2';
  readonly icons: readonly string[];
  readonly parts: Readonly<Record<string, readonly string[]>>;
}

export interface ArenaKey {
  readonly seed: number;
  /** Letter → source (`castalia` or library id). */
  readonly key: Readonly<Record<string, string>>;
  /** Source → reference name used (for the report). */
  readonly names: Readonly<Record<string, string>>;
  /** No same-concept reference at all: only our entry, absolute bar. */
  readonly noReference: boolean;
  /** References came (partly) from a mapped closest-equivalent concept. */
  readonly equivalent: string | null;
}

export interface L3Key {
  readonly level: 'l3';
  readonly arenas: Readonly<Record<string, ArenaKey>>;
  /** Icons left out with `--only-changed` → round of their last real pass. Scored as carried passes. */
  readonly carried?: Readonly<Record<string, number>>;
}

export class VerdictError extends Error {}

// ---------------------------------------------------------------------------
// Ingest: validate + unblind

export function parseVerdict(json: unknown, level: Level): L2Verdict | L3Verdict {
  const schema = level === 'l2' ? l2VerdictSchema : l3VerdictSchema;
  const r = schema.safeParse(json);
  if (!r.success) throw new VerdictError(`verdict does not match the ${level} schema:\n${formatZodError(r.error)}`);
  return r.data;
}

export function unblindL2(v: L2Verdict, manifest: L2Manifest, judge: string): Judgement[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const i of v.icons) {
    if (!manifest.icons.includes(i.icon)) problems.push(`unknown icon "${i.icon}" (packet has: ${manifest.icons.join(', ')})`);
    if (seen.has(i.icon)) problems.push(`icon "${i.icon}" judged twice`);
    seen.add(i.icon);
  }
  const missing = manifest.icons.filter((id) => !seen.has(id));
  if (missing.length) problems.push(`missing icons: ${missing.join(', ')}`);
  if (problems.length) throw new VerdictError(problems.join('\n'));
  return v.icons.map((i) => ({ icon: i.icon, judge, level: 'l2', rank: null, entrants: 1, scores: i.scores, feedback: i.feedback }));
}

export function unblindL3(v: L3Verdict, key: L3Key, judge: string): Judgement[] {
  const problems: string[] = [];
  const out: Judgement[] = [];
  const seen = new Set<string>();
  for (const a of v.arenas) {
    const k = key.arenas[a.arena];
    if (!k) {
      problems.push(`unknown arena "${a.arena}"`);
      continue;
    }
    if (seen.has(a.arena)) problems.push(`arena "${a.arena}" judged twice`);
    seen.add(a.arena);
    const letters = Object.keys(k.key).sort();
    const ranked = [...a.ranking].sort();
    if (ranked.length !== letters.length || ranked.some((l, i) => l !== letters[i]))
      problems.push(`${a.arena}: ranking must list each of ${letters.join(', ')} exactly once (got ${a.ranking.join(', ')})`);
    for (const l of letters) if (!a.scores[l]) problems.push(`${a.arena}: no scores for entry ${l}`);
    for (const l of Object.keys(a.scores)) if (!letters.includes(l)) problems.push(`${a.arena}: scores for unknown entry ${l}`);
    for (const f of a.feedback) if (!letters.includes(f.entry)) problems.push(`${a.arena}: feedback for unknown entry ${f.entry}`);
    const ours = Object.entries(k.key).find(([, src]) => src === OURS)?.[0];
    if (!ours) problems.push(`${a.arena}: key has no ${OURS} entry`);
    if (problems.length || !ours) continue;
    const rankOf = (l: string): number => a.ranking.indexOf(l) + 1;
    out.push({
      icon: a.arena,
      judge,
      level: 'l3',
      rank: k.noReference ? null : rankOf(ours),
      entrants: letters.length,
      scores: a.scores[ours]!,
      feedback: a.feedback.filter((f) => f.entry === ours).map(({ part, issue, fix }) => ({ part, issue, fix })),
      competitors: letters.filter((l) => l !== ours).map((l) => ({ source: k.key[l]!, rank: rankOf(l), scores: a.scores[l]! })),
    });
  }
  const missing = Object.keys(key.arenas).filter((id) => !seen.has(id));
  if (missing.length) problems.push(`missing arenas: ${missing.join(', ')}`);
  if (problems.length) throw new VerdictError(problems.join('\n'));
  return out;
}

// ---------------------------------------------------------------------------
// Pass rule

export const median = (xs: readonly number[]): number => {
  if (!xs.length) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
};

export type Status = 'pass' | 'fail' | 'pending' | 'l2-pass' | 'l1-fail';

export interface IconScore {
  readonly icon: string;
  readonly level: Level;
  readonly status: Status;
  readonly judges: readonly string[];
  readonly ranks: readonly number[];
  readonly medianRank: number | null;
  /** Judges that ranked ours first. */
  readonly firsts: number;
  readonly entrants: number;
  /** Median across judges per category. */
  readonly categories: Scores;
  /** Lowest single-judge score per category (for disagreement flags). */
  readonly lowest: Scores;
  readonly minCategory: number;
  /** Mean of the category medians: the trajectory / plateau score. */
  readonly score: number;
  readonly noReference: boolean;
  /** Glyph: scored on `leanRule.counted` only, top-2 rank rule. */
  readonly lean: boolean;
  /** Categories that count toward the pass and the score (all of them unless lean). */
  readonly counted: readonly Category[];
  readonly bar: number;
  /** Per-category threshold actually applied (relative categories: best reference median + margin). */
  readonly thresholds: Readonly<Partial<Record<Category, number>>>;
  /** Best reference median per relative category, when references were judged. */
  readonly bestReference: Readonly<Partial<Record<Category, number>>>;
  readonly reasons: readonly string[];
  /** Judges disagree strongly (rank spread ≥ 3 or a category spread ≥ 3). */
  readonly disagreement: boolean;
}

export interface DecideOptions {
  readonly level: Level;
  readonly noReference?: boolean;
  /** References came from a closest-equivalent concept: rank rule plus the absolute bar. */
  readonly equivalent?: boolean;
  readonly expectedJudges?: number;
  /** Glyph (`glyph: true` in the construction): lean-glyph pass rule. */
  readonly lean?: boolean;
}

const r2 = (x: number): number => Math.round(x * 100) / 100;

/**
 * Apply the pass rule to one icon's judgements.
 *
 * L3: median rank 1 AND at least 2/3 of the expected judges rank ours first AND every category
 * median ≥ 8. No-reference concepts skip the rank part and need ≥ 8.5 everywhere; concepts judged
 * against a closest equivalent need both. Fewer judgements than expected → `pending`.
 * L2 (single fast judge): every category ≥ 8 → `l2-pass` (ready for the council), else `fail`.
 * Lean glyphs: signature and distinctiveness do not count. L3 needs median rank ≤ 2 (no firsts
 * requirement; no rank rule without references) and legibility, craft and consistency medians ≥ 8.5;
 * L2 needs those three ≥ 8.5. The score is the mean of the counted medians.
 */
export function decide(icon: string, js: readonly Judgement[], opts: DecideOptions): IconScore {
  const level = opts.level;
  const expected = level === 'l2' ? 1 : (opts.expectedJudges ?? passRule.judges);
  const noRef = opts.noReference ?? false;
  const lean = opts.lean ?? false;
  const counted: readonly Category[] = lean ? leanRule.counted : categories;
  const bar = lean ? leanRule.bar : noRef || opts.equivalent ? passRule.noReferenceBar : passRule.bar;
  const mine = js.filter((j) => j.icon === icon && j.level === level);
  const cats = Object.fromEntries(categories.map((c) => [c, r2(median(mine.map((j) => j.scores[c])))])) as Scores;
  const lowest = Object.fromEntries(categories.map((c) => [c, mine.length ? Math.min(...mine.map((j) => j.scores[c])) : NaN])) as Scores;
  const ranks = mine.map((j) => j.rank).filter((r): r is number => r !== null);
  const medianRank = ranks.length ? median(ranks) : null;
  const firsts = ranks.filter((r) => r === 1).length;
  const minCategory = Math.min(...counted.map((c) => cats[c]));
  const score = r2(counted.reduce((a, c) => a + cats[c], 0) / counted.length);
  const reasons: string[] = [];

  // Relative categories: beat the best reference by a margin (L3 with references); L2 has no field, so skip them.
  const bestReference: Partial<Record<Category, number>> = {};
  if (level === 'l3' && !noRef) {
    for (const c of relativeRule.categories) {
      if (!counted.includes(c)) continue;
      const bySource = new Map<string, number[]>();
      for (const j of mine) for (const k of j.competitors ?? []) (bySource.get(k.source) ?? bySource.set(k.source, []).get(k.source)!).push(k.scores[c]);
      if (bySource.size) bestReference[c] = Math.max(...[...bySource.values()].map((xs) => r2(median(xs))));
    }
  }
  const gated = level === 'l2' ? counted.filter((c) => !relativeRule.categories.includes(c)) : counted;
  const thresholds: Partial<Record<Category, number>> = Object.fromEntries(
    gated.map((c) => [c, c in bestReference ? r2(bestReference[c]! + relativeRule.margin) : bar]),
  );

  let status: Status;
  if (mine.length < expected) {
    status = 'pending';
    reasons.push(`${mine.length}/${expected} judges in`);
  } else {
    const low = gated.filter((c) => cats[c] < thresholds[c]!);
    const absLow = low.filter((c) => !(c in bestReference));
    const relLow = low.filter((c) => c in bestReference);
    if (absLow.length) reasons.push(`below ${bar}: ${absLow.map((c) => `${c} ${cats[c]}`).join(', ')}`);
    if (relLow.length)
      reasons.push(`not ${relativeRule.margin} above the best reference: ${relLow.map((c) => `${c} ${cats[c]} vs ${bestReference[c]}`).join(', ')}`);
    let rankOk = true;
    if (level === 'l3' && !noRef && lean) {
      if (medianRank === null || medianRank > leanRule.maxMedianRank) {
        rankOk = false;
        reasons.push(`median rank ${medianRank} (lean glyph needs ≤ ${leanRule.maxMedianRank})`);
      }
    } else if (level === 'l3' && !noRef) {
      if (medianRank !== 1) {
        rankOk = false;
        reasons.push(`median rank ${medianRank} (needs 1)`);
      }
      if (firsts * 3 < expected * 2) {
        rankOk = false;
        reasons.push(`${firsts}/${expected} judges rank it first (needs ≥2/3)`);
      }
    }
    status = low.length === 0 && rankOk ? (level === 'l3' ? 'pass' : 'l2-pass') : 'fail';
  }
  const spread = (xs: number[]): number => (xs.length ? Math.max(...xs) - Math.min(...xs) : 0);
  const disagreement = mine.length > 1 && (spread(ranks) >= 3 || categories.some((c) => spread(mine.map((j) => j.scores[c])) >= 3));
  return {
    icon,
    level,
    status,
    judges: mine.map((j) => j.judge),
    ranks,
    medianRank,
    firsts,
    entrants: mine[0]?.entrants ?? 0,
    categories: cats,
    lowest,
    minCategory: r2(minCategory),
    score,
    noReference: noRef,
    lean,
    counted,
    bar,
    thresholds,
    bestReference,
    reasons,
    disagreement,
  };
}

// ---------------------------------------------------------------------------
// Feedback: map parts, merge, dedupe, weight

export interface MergedFeedback {
  readonly icon: string;
  /** DSL part name, or `general`. */
  readonly part: string;
  /** False when the judge named a part we could not map; `rawPart` keeps their words. */
  readonly partValid: boolean;
  readonly rawPart?: string;
  readonly issue: string;
  readonly fix: string;
  readonly judges: readonly string[];
  /** Share of this icon's judges that raised it (0..1). */
  readonly weight: number;
  readonly level: Level;
}

const GENERAL = new Set(['general', 'whole', 'overall', 'icon', 'all', 'entire icon', 'whole icon', '-', 'n/a']);

/** Map a judge's part words to a DSL part name. */
export function mapPart(raw: string, parts: readonly string[]): { part: string; valid: boolean } {
  const s = raw.trim().toLowerCase();
  if (GENERAL.has(s)) return { part: 'general', valid: true };
  const exact = parts.find((p) => p.toLowerCase() === s);
  if (exact) return { part: exact, valid: true };
  const words = new Set(s.split(/[^a-z0-9]+/).filter(Boolean));
  const hit = parts.find((p) => p.toLowerCase().split(/[^a-z0-9]+/).every((w) => words.has(w) || words.has(`${w}s`)));
  if (hit) return { part: hit, valid: true };
  return { part: 'general', valid: false };
}

const STOP = new Set(
  'a an the is are be to of in on at and or it its this that too very with for as by from into than then so not no but at 16px 24px 48px px icon entry slightly bit more less'.split(' '),
);
const tokens = (s: string): Set<string> =>
  new Set(
    s
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length > 1 && !STOP.has(w))
      .map((w) => w.replace(/(ing|ed|es|s)$/, '').replace(/e$/, '')),
  );

export function jaccard(a: string, b: string): number {
  const A = tokens(a);
  const B = tokens(b);
  if (!A.size && !B.size) return 1;
  let inter = 0;
  for (const t of A) if (B.has(t)) inter++;
  return inter / (A.size + B.size - inter);
}

/** Similarity at or above which two items on the same part count as the same point. */
export const DEDUPE_THRESHOLD = 0.34;

/**
 * Merge every judge's feedback for a round. Items on the same icon + part whose issue texts overlap
 * (token Jaccard ≥ DEDUPE_THRESHOLD) collapse into one; a judge counts once per item. Weight is the
 * share of the icon's judges that raised it. Sorted by icon, then weight (desc).
 */
export function mergeFeedback(js: readonly Judgement[], partsOf: (icon: string) => readonly string[]): MergedFeedback[] {
  const judgesPerIcon = new Map<string, Set<string>>();
  for (const j of js) (judgesPerIcon.get(j.icon) ?? judgesPerIcon.set(j.icon, new Set()).get(j.icon)!).add(j.judge);
  interface Cluster {
    icon: string;
    part: string;
    partValid: boolean;
    rawPart?: string;
    issue: string;
    fix: string;
    judges: Set<string>;
    level: Level;
  }
  const clusters: Cluster[] = [];
  for (const j of js) {
    for (const f of j.feedback) {
      const { part, valid } = mapPart(f.part, partsOf(j.icon));
      const text = `${f.issue} ${f.fix}`;
      const c = clusters.find(
        (c) => c.icon === j.icon && c.part === part && c.partValid === valid && jaccard(`${c.issue} ${c.fix}`, text) >= DEDUPE_THRESHOLD,
      );
      if (c) {
        c.judges.add(j.judge);
        // keep the most specific wording
        if (f.issue.length > c.issue.length) c.issue = f.issue;
        if (f.fix.length > c.fix.length) c.fix = f.fix;
      } else {
        clusters.push({ icon: j.icon, part, partValid: valid, ...(valid ? {} : { rawPart: f.part }), issue: f.issue, fix: f.fix, judges: new Set([j.judge]), level: j.level });
      }
    }
  }
  return clusters
    .map((c) => ({
      icon: c.icon,
      part: c.part,
      partValid: c.partValid,
      ...(c.rawPart !== undefined ? { rawPart: c.rawPart } : {}),
      issue: c.issue,
      fix: c.fix,
      judges: [...c.judges].sort(),
      weight: r2(c.judges.size / (judgesPerIcon.get(c.icon)?.size ?? 1)),
      level: c.level,
    }))
    .sort((a, b) => a.icon.localeCompare(b.icon) || b.weight - a.weight || a.part.localeCompare(b.part));
}

// ---------------------------------------------------------------------------
// Plateau

export interface Plateau {
  readonly plateau: boolean;
  readonly reason?: string;
}

/**
 * `scores` are one icon's scores in round order. Plateau when there are more than `rounds` of them
 * and the best of the last `rounds` beats the best before them by less than `threshold`.
 */
export function detectPlateau(scores: readonly number[], rounds: number = plateauRule.rounds, threshold: number = plateauRule.threshold): Plateau {
  const xs = scores.filter((s) => Number.isFinite(s));
  if (xs.length <= rounds) return { plateau: false };
  const before = Math.max(...xs.slice(0, -rounds));
  const recent = Math.max(...xs.slice(-rounds));
  const gain = r2(recent - before);
  if (gain < threshold) return { plateau: true, reason: `best of last ${rounds} rounds ${recent} vs ${before} before (gain ${gain} < ${threshold})` };
  return { plateau: false };
}

export const categoryOf = (c: string): c is Category => (categories as readonly string[]).includes(c);
