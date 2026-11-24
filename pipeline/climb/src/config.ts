import { signature, type SignatureVariant } from '@castalia/rulebook';

/** The signature every climb round compiles with: the locked house style (the tuned chamfer, 2026-11-24). */
export const SIGNATURE: SignatureVariant = signature.selected;

/** Rubric categories, in report order. Keys are what judges write in verdict JSON. */
export const categories = ['legibility16', 'craft', 'consistency', 'signature', 'distinctiveness'] as const;
export type Category = (typeof categories)[number];
export type Scores = Record<Category, number>;

export const categoryLabels: Record<Category, string> = {
  legibility16: '16px legibility',
  craft: 'craft',
  consistency: 'golden-set consistency',
  signature: 'signature adherence',
  distinctiveness: 'distinctiveness',
};

/** Pass rule (docs/decisions.md, "Batches, judging & pass criterion"). */
export const passRule = {
  /** L3 council size. */
  judges: 3,
  /** No rubric category (median across judges) below this. */
  bar: 8,
  /** Absolute bar for concepts judged without a same-concept reference. */
  noReferenceBar: 8.5,
} as const;

/**
 * Relative categories (docs/decisions.md, 2026-11-24): no library scores ≥ 8 on these, so an absolute bar
 * cannot be met. With references, ours passes a relative category when its median is at least the best
 * reference's median + `margin`. No-reference arenas keep the absolute bar. The L2 fast judge sees no
 * references, so its gate skips these categories.
 */
export const relativeRule = {
  categories: ['signature', 'distinctiveness'] as readonly Category[],
  margin: 0.5,
} as const;

/**
 * Lean glyphs (`glyph: true`: x, plus, check, chevrons, bare arrows, menu, dots, play, pause and the like) are
 * too spare to carry a signature or to be distinctive (docs/decisions.md, 2026-11-23). Only `counted` categories
 * score; they pass with median rank ≤ `maxMedianRank` and every counted median ≥ `bar`. No firsts requirement.
 */
export const leanRule = {
  counted: ['legibility16', 'craft', 'consistency'] as readonly Category[],
  bar: 8.5,
  maxMedianRank: 2,
} as const;

/** Plateau detection: no improvement of at least `threshold` in the last `rounds` judged rounds. */
export const plateauRule = { rounds: 3, threshold: 0.25 } as const;

/**
 * First round judged under the current house style, per batch. Earlier rounds were judged on a different
 * library-wide character, so they are left out of deltas and plateau detection (docs/decisions.md,
 * 2026-11-24: chamfer + leaf locked after golden round 5, then the chamfer tuned after golden round 6;
 * round 7 is the first round under the tuned style).
 */
export const styleEpoch: Readonly<Record<string, number>> = { golden: 7 };

/** L1 thresholds. `fail` excludes the icon from judging; `warn` goes into the brief. */
export const l1Rules = {
  /** Any element pair merging at 16px fails. */
  maxCollisions: 0,
  /**
   * Perceptual similarity to a same-concept reference at or above the bar is a near-copy (fail). The bar is
   * max(nearCopy, closest pair of references + nearCopyMargin): independent sets drawing the same concept land
   * at 0.65–0.92 (search lucide↔iconoir is 0.997: a circle and a line leave no room), so we only fail an icon
   * that sits closer to a reference than the references sit to each other.
   */
  nearCopy: 0.92,
  nearCopyMargin: 0.01,
  /** Ink density relative to the golden neighbours' mean: warn outside this band, fail outside the wide band. */
  inkRatioWarn: [0.75, 1.33] as const,
  inkRatioFail: [0.55, 1.8] as const,
  /** Optical centre offset at 16px, in output pixels. */
  opticalWarn: 0.5,
  opticalFail: 1.0,
  /** Share of partially covered inked pixels at 16px. */
  blurWarn: 0.7,
} as const;

/** Icons per L2 contact sheet, and golden neighbours shown beside each. */
export const L2_PER_SHEET = 16;
export const GOLDEN_NEIGHBOURS = 4;

/** Pixel sizes every packet shows (light + dark each). */
export const SIZES = [16, 24, 48] as const;

export interface ReferenceLibrary {
  readonly id: string;
  /** npm package fetched from jsDelivr. */
  readonly pkg: string;
  /** Pinned version (same versions research/ harvested names from). */
  readonly version: string;
  readonly licence: string;
  /** Key in research/concepts.json `libs`. */
  readonly conceptKey: string;
  readonly file: (name: string) => string;
}

/** L3 arena opponents, each at its own default weight. */
export const arenaLibraries: readonly ReferenceLibrary[] = [
  { id: 'lucide', pkg: 'lucide-static', version: '1.78.0', licence: 'ISC', conceptKey: 'lucide', file: (n) => `icons/${n}.svg` },
  { id: 'phosphor', pkg: '@phosphor-icons/core', version: '2.1.1', licence: 'MIT', conceptKey: 'phosphor', file: (n) => `assets/regular/${n}.svg` },
  { id: 'tabler', pkg: '@tabler/icons', version: '3.52.0', licence: 'MIT', conceptKey: 'tabler', file: (n) => `icons/outline/${n}.svg` },
  { id: 'material', pkg: '@material-symbols/svg-400', version: '0.49.0', licence: 'Apache-2.0', conceptKey: 'material', file: (n) => `outlined/${n}.svg` },
  { id: 'iconoir', pkg: 'iconoir', version: '7.12.2', licence: 'MIT', conceptKey: 'iconoir', file: (n) => `icons/regular/${n}.svg` },
];

/** Label of our entry in L3 keys. */
export const OURS = 'castalia';
