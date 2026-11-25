/** Judge ids of the naming panel (ORCHESTRATION.md: the same ids every round). */
export const DEFAULT_JUDGES = ['opus', 'codex', 'muse'] as const;

/**
 * Meaning check (docs/design-statement.md, "Checks"): judges see each icon alone, with no name, no
 * references and no other icons, and say what it depicts. An icon passes when at least `firstShare` of
 * the expected panel name it correctly with their first guess. A correct name only among the later
 * guesses counts toward the report, not the pass.
 */
export const meaningRule = {
  /** Expected panel size. */
  judges: 3,
  /** Share of the expected panel whose first guess must be right. */
  firstShare: 2 / 3,
  /** Guesses a judge may give per image, best first. */
  guesses: 3,
} as const;

/** L1 thresholds. `fail` keeps the icon out of the naming packet; `warn` goes into the brief. */
export const l1Rules = {
  /** Any element pair merging in the 16px drawing fails. */
  maxCollisions: 0,
  /**
   * Perceptual similarity to a same-concept reference at or above the bar is a near-copy (fail). The bar is
   * max(nearCopy, closest pair of references + nearCopyMargin): independent sets drawing the same concept land
   * at 0.65–0.92 (search lucide↔iconoir is 0.997: a circle and a line leave no room), so we only fail an icon
   * that sits closer to a reference than the references sit to each other.
   */
  nearCopy: 0.92,
  nearCopyMargin: 0.01,
  /** Ink density relative to the seed set's median: warn outside this band, fail outside the wide band. */
  inkRatioWarn: [0.75, 1.33] as const,
  inkRatioFail: [0.55, 1.8] as const,
  /** Optical centre offset at 16px, in output pixels. */
  opticalWarn: 0.5,
  opticalFail: 1.0,
  /** Share of partially covered inked pixels in the 16px drawing. */
  blurWarn: 0.7,
} as const;

/** Pixel sizes each naming image shows (light and dark band each). */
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

/**
 * Libraries the near-copy check compares against. Used only by L1, never shown to a judge: other sets
 * confirm a metaphor and catch tracing, they are not a style target.
 */
export const referenceLibraries: readonly ReferenceLibrary[] = [
  { id: 'lucide', pkg: 'lucide-static', version: '1.78.0', licence: 'ISC', conceptKey: 'lucide', file: (n) => `icons/${n}.svg` },
  { id: 'phosphor', pkg: '@phosphor-icons/core', version: '2.1.1', licence: 'MIT', conceptKey: 'phosphor', file: (n) => `assets/regular/${n}.svg` },
  { id: 'tabler', pkg: '@tabler/icons', version: '3.52.0', licence: 'MIT', conceptKey: 'tabler', file: (n) => `icons/outline/${n}.svg` },
  { id: 'material', pkg: '@material-symbols/svg-400', version: '0.49.0', licence: 'Apache-2.0', conceptKey: 'material', file: (n) => `outlined/${n}.svg` },
  { id: 'iconoir', pkg: 'iconoir', version: '7.12.2', licence: 'MIT', conceptKey: 'iconoir', file: (n) => `icons/regular/${n}.svg` },
];
