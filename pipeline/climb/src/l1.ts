import { lintIcon, type Issue } from '@castalia/lint';
import { pixelMetrics, type PixelMetrics } from '@castalia/render';
import type { IconDefinition } from '@castalia/dsl';
import type { Tier } from '@castalia/rulebook';
import { l1Rules, SIGNATURE } from './config.js';
import { compileUi } from './icons.js';
import { similarity } from './pixels.js';

export interface SimilarityHit {
  readonly source: string;
  readonly name: string;
  readonly value: number;
}

export interface L1Result {
  readonly icon: string;
  /** Repo-relative construction file. */
  readonly file: string;
  readonly ok: boolean;
  readonly failures: readonly string[];
  readonly warnings: readonly string[];
  readonly lint: readonly Issue[];
  readonly metrics: PixelMetrics | null;
  readonly inkRatio: number | null;
  readonly neighbours: readonly string[];
  readonly similarity: readonly SimilarityHit[];
  readonly parts: readonly string[];
}

export interface L1Inputs {
  readonly lint: readonly Issue[];
  readonly metrics: PixelMetrics;
  /** Ink density of the golden neighbours at 16px. */
  readonly neighbourInk: readonly number[];
  readonly similarity: readonly SimilarityHit[];
  /** Highest similarity between two references of this concept (null with fewer than two). */
  readonly referenceFloor?: number | null;
  /** Detail tier of the icon under test. */
  readonly tier?: Tier;
}

/** Similarity at which an icon counts as a near-copy, given how alike the references are to each other. */
export const nearCopyBar = (referenceFloor: number | null | undefined): number =>
  Math.round(Math.max(l1Rules.nearCopy, (referenceFloor ?? 0) + l1Rules.nearCopyMargin) * 1000) / 1000;

const f2 = (x: number): string => x.toFixed(2);

/** Turn raw L1 measurements into failures (exclude from judging) and warnings (go into the brief). */
export function assessL1(x: L1Inputs): { failures: string[]; warnings: string[]; inkRatio: number | null } {
  const failures: string[] = [];
  const warnings: string[] = [];
  for (const i of x.lint) {
    const line = `lint ${i.rule}${i.part ? ` (${i.part})` : ''}: ${i.message} — fix: ${i.fix}`;
    (i.severity === 'error' ? failures : warnings).push(line);
  }
  const m = x.metrics;
  if (m.collisions > l1Rules.maxCollisions) failures.push(`16px collisions: ${m.collisions} px where ${m.collidingPairs.join(', ')} merge`);
  if (m.blur > l1Rules.blurWarn) warnings.push(`16px blur ${f2(m.blur)} (> ${l1Rules.blurWarn}): many strokes fall between pixels; snap key strokes to the pixel grid`);
  const off = Math.hypot(m.opticalOffset[0], m.opticalOffset[1]);
  const offMsg = `optical centre off by ${f2(off)} px at 16px (x ${f2(m.opticalOffset[0])}, y ${f2(m.opticalOffset[1])})`;
  if (off > l1Rules.opticalFail) failures.push(offMsg);
  else if (off > l1Rules.opticalWarn) warnings.push(offMsg);
  let inkRatio: number | null = null;
  if (x.neighbourInk.length) {
    const mean = x.neighbourInk.reduce((a, b) => a + b, 0) / x.neighbourInk.length;
    inkRatio = Math.round((m.inkDensity / mean) * 100) / 100;
    const msg = `ink density ${f2(m.inkDensity)} is ${inkRatio}× the golden neighbours' ${f2(mean)}`;
    // A lean glyph (minus, chevron) cannot gain ink without a longer stroke or a heavier weight, so light is only a warning there.
    const tooLight = inkRatio < l1Rules.inkRatioFail[0] && x.tier !== 'lean';
    if (tooLight || inkRatio > l1Rules.inkRatioFail[1]) failures.push(msg);
    else if (inkRatio < l1Rules.inkRatioWarn[0] || inkRatio > l1Rules.inkRatioWarn[1]) warnings.push(msg);
  }
  const bar = nearCopyBar(x.referenceFloor);
  for (const s of x.similarity)
    if (s.value >= bar) failures.push(`near-copy of a reference (${s.source} "${s.name}", similarity ${s.value} ≥ ${bar}); change the construction, not just the weight`);
  return { failures, warnings, inkRatio };
}

/** Full L1 for one loaded icon. */
export function runL1(def: IconDefinition, file: string, parts: readonly string[], neighbours: readonly { id: string; ink: number }[], refs: readonly { source: string; name: string; svg: string }[]): L1Result {
  let lint: Issue[];
  try {
    lint = lintIcon(def, [SIGNATURE]);
  } catch (err) {
    lint = [{ icon: def.id, rule: 'parts', severity: 'error', message: (err as Error).message, fix: 'Fix the construction so it compiles.' }];
  }
  let svg: string;
  try {
    svg = compileUi(def).svg;
  } catch (err) {
    return { icon: def.id, file, ok: false, failures: [`does not compile: ${(err as Error).message}`], warnings: [], lint, metrics: null, inkRatio: null, neighbours: [], similarity: [], parts };
  }
  const metrics = pixelMetrics(compileUi(def), 16, `ui/${SIGNATURE}`);
  const sims = refs.map((r) => ({ source: r.source, name: r.name, value: similarity(svg, r.svg) })).sort((a, b) => b.value - a.value);
  let referenceFloor: number | null = null;
  for (let i = 0; i < refs.length; i++)
    for (let j = i + 1; j < refs.length; j++) referenceFloor = Math.max(referenceFloor ?? 0, similarity(refs[i]!.svg, refs[j]!.svg));
  const { failures, warnings, inkRatio } = assessL1({ lint, metrics, neighbourInk: neighbours.map((n) => n.ink), similarity: sims, referenceFloor, tier: def.tier });
  return { icon: def.id, file, ok: failures.length === 0, failures, warnings, lint, metrics, inkRatio, neighbours: neighbours.map((n) => n.id), similarity: sims, parts };
}

export function failedLoad(icon: string, file: string, error: string): L1Result {
  return { icon, file, ok: false, failures: [`does not load: ${error}`], warnings: [], lint: [], metrics: null, inkRatio: null, neighbours: [], similarity: [], parts: [] };
}
