/**
 * Castalia rulebook tokens. The single source for every number the DSL,
 * compiler, linter and motion generators are allowed to use.
 *
 * Conventions
 * - Geometry is in grid units of the active size (UI: 24 grid, Display: 48 grid).
 * - Keylines describe INK extents (outer edge of the stroke), not centrelines.
 * - Motion durations are milliseconds; translate amplitudes are UI grid units.
 */

export type Size = 'ui' | 'display';
export type Tier = 'lean' | 'standard' | 'rich';
export type SignatureVariant =
  | 'control'
  | 'corner'
  | 'corner-tr'
  | 'gaps'
  | 'hybrid'
  | 'hybrid-tr'
  // Character bake-off: corner-tr plus one library-wide trait (see `characterVariants`).
  | 'gaps-tr'
  | 'chamfer-tr'
  | 'tight-tr'
  | 'leaf-tr'
  // House character judged in golden round 6 (2026-11-24): chamfer + leaf. The locked style is now the
  // tuned `chamfer-tr`.
  | 'chamfer-leaf-tr';

/** Which container corner the corner signature sharpens: bottom-left or top-right. */
export type SignatureCorner = 'bl' | 'tr';

export interface RadiusScale {
  /** Outer corners of containers (cards, pages, bubbles). */
  readonly outer: number;
  /** Inner shapes nested in a container (doors, windows, screens). */
  readonly inner: number;
  /** Small details (tabs, notches, fold corners). */
  readonly detail: number;
}

export interface GridTokens {
  readonly size: Size;
  readonly viewBox: number;
  readonly padding: number;
  readonly live: number;
  /** Main stroke width. */
  readonly stroke: number;
  /** Hairline stroke width, or null when hairlines are not allowed at this size. */
  readonly hairline: number | null;
  /** UI unit → this grid. 1 for UI, 2 for Display. */
  readonly scale: number;
  readonly keylines: {
    /** Diameter of the circle keyline (ink). */
    readonly circle: number;
    /** Side of the square keyline (ink). */
    readonly square: number;
    /** Portrait rectangle [w, h] (ink). */
    readonly portrait: readonly [number, number];
    /** Landscape rectangle [w, h] (ink). */
    readonly landscape: readonly [number, number];
  };
  readonly radii: RadiusScale;
  /** Minimum ink gap between two parallel strokes. */
  readonly minGap: number;
  /** Dot accent radius (filled). */
  readonly dot: number;
  readonly badge: {
    /** Centre of the modifier glyph. */
    readonly center: readonly [number, number];
    /** Glyph radius (centreline); every glyph fits inside this circle. */
    readonly radius: number;
    /** Ink gap between the badge glyph and the knocked-out base. */
    readonly gap: number;
  };
  readonly signature: {
    /** Radius for non-signature corners of containers in the `corner` signature. */
    readonly cornerRadius: number;
    /** Visible gap length for the `gaps` / `hybrid` signature. */
    readonly gap: number;
  };
}

const UI_STROKE = 1.75;

export const ui: GridTokens = {
  size: 'ui',
  viewBox: 24,
  padding: 2,
  live: 20,
  stroke: UI_STROKE,
  hairline: null,
  scale: 1,
  keylines: { circle: 20, square: 18.25, portrait: [15.25, 20], landscape: [18.25, 15.25] },
  radii: { outer: 3, inner: 2, detail: 1 },
  minGap: 1.5,
  dot: 1.125,
  badge: { center: [18, 18], radius: 3, gap: 1.5 },
  signature: { cornerRadius: 3, gap: 1.5 },
};

/** Display radii are ~1.6x UI (optical), not 2x. */
const DISPLAY_RADIUS_FACTOR = 1.6;

export const display: GridTokens = {
  size: 'display',
  viewBox: 48,
  padding: 4,
  live: 40,
  stroke: 2.5,
  hairline: 1.25,
  scale: 2,
  keylines: { circle: 40, square: 36.5, portrait: [30.5, 40], landscape: [36.5, 30.5] },
  radii: {
    outer: ui.radii.outer * DISPLAY_RADIUS_FACTOR,
    inner: ui.radii.inner * DISPLAY_RADIUS_FACTOR,
    detail: ui.radii.detail * DISPLAY_RADIUS_FACTOR,
  },
  minGap: 2.5,
  dot: 1.75,
  badge: { center: [36, 36], radius: 6, gap: 2.4 },
  signature: { cornerRadius: ui.signature.cornerRadius * DISPLAY_RADIUS_FACTOR, gap: 2.4 },
};

export const grids: Readonly<Record<Size, GridTokens>> = { ui, display };

/**
 * Every radius a construction may use at a given size (0 = sharp), plus the tight container radii the
 * locked chamfer puts on containers (outer and inner × character.tight).
 */
export function allowedRadii(size: Size): readonly number[] {
  const g = grids[size];
  const k = character.tight;
  return [0, g.radii.detail, g.radii.inner, g.radii.outer, g.signature.cornerRadius, g.radii.outer * k, g.radii.inner * k];
}

/** Every stroke width a compiled SVG may contain at a given size. */
export function allowedStrokeWidths(size: Size): readonly number[] {
  const g = grids[size];
  return g.hairline === null ? [g.stroke] : [g.stroke, g.hairline];
}

// ---------------------------------------------------------------------------
// Detail budgets — maximum drawn elements per tier and size.
// ---------------------------------------------------------------------------

export const detailBudgets: Readonly<Record<Tier, Readonly<Record<Size, number>>>> = {
  lean: { ui: 4, display: 6 },
  standard: { ui: 7, display: 10 },
  rich: { ui: 9, display: 14 },
};

/** Hairlines are a Display / rich-tier tool only. */
export function hairlineAllowed(size: Size, tier: Tier): boolean {
  return size === 'display' && tier === 'rich';
}

// ---------------------------------------------------------------------------
// Optical tokens.
// ---------------------------------------------------------------------------

export const optical = {
  /** Circles flagged `overshoot` grow by this factor to read as large as flat-edged shapes. */
  overshoot: 1.04,
  /**
   * How far (UI units; ×scale at Display) ink of an `overshoot` element may enter the padding.
   * Round and pointed ink reads smaller than flat ink of the same extent, so it may bleed.
   */
  bleed: 0.375,
  /**
   * The 16px pixel grid in UI units. At 16px one pixel is 1.5 units, so a 1.75 stroke whose
   * centreline sits on `offset + k·step` (… 3.75, 5.25, …, 11.25, 12.75, …, 20.25) fills one
   * whole pixel column/row; on 12.0 it smears over two half-grey ones. Axis-aligned strokes snap here.
   */
  pixelGrid: { step: 1.5, offset: 0.75 },
  /**
   * Ink density (geometric ink coverage of the 24 canvas, 0..1).
   * - `neighbours`: an icon is compared with the median of its k golden neighbours of closest footprint.
   * - `band`: allowed ratio to that median (lint warning outside it). Wide on purpose: a check and a
   *   globe share a footprint but not a structure, so in-set density only flags 2× outliers. The real
   *   calibration is `reference`, measured per concept in the golden gallery.
   * - `reference`: target ratio to the median of Lucide / Phosphor / Tabler / Iconoir for the same concept.
   */
  density: { neighbours: 6, band: [0.5, 1.7], reference: [0.88, 1.15] },
} as const;

// ---------------------------------------------------------------------------
// Naming grammar.
// ---------------------------------------------------------------------------

/** Closed modifier vocabulary (suffixes). */
export const modifiers = [
  'plus',
  'minus',
  'x',
  'check',
  'alert',
  'off',
  'lock',
  'search',
  'edit',
  'share',
  'sync',
  'up',
  'down',
  'left',
  'right',
] as const;
export type ModifierName = (typeof modifiers)[number];

/** Words that are never allowed in ids: use the modifier vocabulary or drop them. */
export const forbiddenNameWords = [
  'add',
  'remove',
  'delete',
  'new',
  'close',
  'outline',
  'outlined',
  'filled',
  'solid',
  'fill',
  'alt',
  'icon',
  'line',
] as const;

// ---------------------------------------------------------------------------
// Motion tokens.
// ---------------------------------------------------------------------------

export const durations = { xs: 120, sm: 200, md: 320, lg: 520, xl: 900 } as const;
export type DurationToken = keyof typeof durations;

export const easings = {
  linear: 'linear',
  'ease.out': 'cubic-bezier(0.22, 1, 0.36, 1)',
  'ease.in': 'cubic-bezier(0.55, 0, 1, 0.45)',
  'ease.in-out': 'cubic-bezier(0.65, 0, 0.35, 1)',
  'ease.back-out': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
} as const;

export interface SpringPreset {
  readonly stiffness: number;
  readonly damping: number;
  readonly mass: number;
}

export const springs = {
  'spring.snappy': { stiffness: 420, damping: 30, mass: 1 },
  'spring.gentle': { stiffness: 170, damping: 22, mass: 1 },
  'spring.bouncy': { stiffness: 300, damping: 12, mass: 1 },
} as const satisfies Record<string, SpringPreset>;

export type CurveEasingToken = keyof typeof easings;
export type SpringToken = keyof typeof springs;
export type EasingToken = CurveEasingToken | SpringToken;

/** Amplitudes: rotate in degrees, translate in UI units, scale as a delta from 1. */
export const amplitudes = {
  rotate: { sm: 8, md: 15, lg: 25 },
  translate: { sm: 0.5, md: 1, lg: 2 },
  scale: { sm: 0.04, md: 0.08, lg: 0.15 },
} as const;

export type AmplitudeToken = keyof typeof amplitudes.rotate;

export interface MotionCharacterTokens {
  readonly duration: DurationToken;
  readonly easing: EasingToken;
  readonly amplitude: AmplitudeToken;
  readonly description: string;
}

/**
 * Motion characters: one icon gesture authored twice from the same tokens.
 * A recipe tagged with a `character` must use that character's duration and easing,
 * and size its keyframes from `amplitudes[...][character.amplitude]`.
 */
export const motionCharacters = {
  precise: {
    duration: 'md',
    easing: 'ease.out',
    amplitude: 'sm',
    description: 'Short, small, decelerating. Confirms without drawing the eye.',
  },
  playful: {
    duration: 'lg',
    easing: 'spring.bouncy',
    amplitude: 'lg',
    description: 'Longer, bigger, overshooting spring. Rewards the interaction.',
  },
} as const satisfies Record<string, MotionCharacterTokens>;

export type MotionCharacter = keyof typeof motionCharacters;

/** Default motion character: `precise` ships; `playful` is opt-in per product. */
export const defaultMotionCharacter: MotionCharacter = 'precise';

// ---------------------------------------------------------------------------
// Signature selection: rulebook v1 locked `corner-tr`; the character bake-off then locked
// `chamfer-leaf-tr` on top of it, and after golden round 6 the owner tuned it into `chamfer-tr`
// (tight container radii, a pixel-snapped chamfer, no leaf, squared open-form terminals; 2026-11-24,
// see docs/decisions.md). The other variants stay compilable as comparison targets only.
// ---------------------------------------------------------------------------

export const signatureVariants: readonly SignatureVariant[] = [
  'control',
  'corner',
  'corner-tr',
  'gaps',
  'hybrid',
  'hybrid-tr',
  'chamfer-leaf-tr',
  'chamfer-tr',
];

export const signature: { readonly selected: SignatureVariant } = {
  selected: 'chamfer-tr',
};

// ---------------------------------------------------------------------------
// Character bake-off (2026-11-24, docs/decisions.md): library-wide traits layered on top of
// `corner-tr`, applied by the compiler with no per-icon edits. The owner locked chamfer + leaf
// (`chamfer-leaf-tr`), then tuned it after golden round 6 into `chamfer-tr` (now `signature.selected`,
// so the `chamfer` candidate shows the tuned style). The other traits stay as comparison targets and
// are not in `signatureVariants`.
// ---------------------------------------------------------------------------

export type CharacterVariant = 'control' | 'gaps' | 'chamfer' | 'tight' | 'leaf' | 'chamfer-leaf';

export const characterVariants: readonly CharacterVariant[] = ['control', 'gaps', 'chamfer', 'tight', 'leaf', 'chamfer-leaf'];

/** The signature pass that compiles each character candidate. */
export const characterSignatures: Readonly<Record<CharacterVariant, SignatureVariant>> = {
  control: 'corner-tr',
  gaps: 'gaps-tr',
  chamfer: 'chamfer-tr',
  tight: 'tight-tr',
  leaf: 'leaf-tr',
  'chamfer-leaf': 'chamfer-leaf-tr',
};

/** Character trait sizes, as factors of the active grid's radii (so Display scales with them). */
export const character = {
  /** `chamfer-leaf`: leg length of the 45° cut at the signature corner, × radii.outer (3 UI, 4.8 Display). */
  chamfer: 1,
  /**
   * Tuned `chamfer` (locked): candidate legs of the 45° cut, longest first, × radii.outer. At UI that is
   * 4.5 / 3 / 1.5 units = 3 / 2 / 1 whole pixels at 16px (one pixel is 1.5 units), so a cut from a corner
   * on the pixel grid lands on pixel centres; Display scales with its radii (7.2 / 4.8 / 2.4).
   */
  chamferLegs: [1.5, 1, 0.5],
  /**
   * Tuned `chamfer`: the longest leg that is at most this share of both edges at the corner wins, so a
   * short edge (a 10.5 lock body or copy sheet) takes the 3 leg and keeps a clear straight run.
   */
  chamferFit: 0.4,
  /** `tight`: container radii (outer, inner and the signature corner radius) × this. The tuned chamfer uses it too. */
  tight: 0.5,
  /** `leaf`: the container's bottom-left corner radius, × radii.outer. */
  leaf: 1.5,
} as const;

/**
 * Open-form extension of `corner-tr` (2026-11-23): icons without a container square the stroke
 * terminal or joint furthest to the top-right. Lengths are UI units (scaled at Display).
 */
export const signatureOpen = {
  /** Candidates within this much of the best (x − y) tie; the tie goes to the top-most, then right-most. */
  margin: 0.5,
  /** A vertex is a joint when the stroke turns by at least this many degrees there (smooth tangents are not). */
  jointAngle: 20,
  /** SVG default mitre limit: sharper joints fall back to a bevel, so they never spike. */
  miterLimit: 4,
  /** Extra clearance (beyond both half-strokes) for a terminal or joint to count as touching another stroke. */
  touch: 0.05,
} as const;

// ---------------------------------------------------------------------------
// Golden set: the icons rulebook v1 is judged by (notes in rulebook/golden.md).
// Gallery order: objects & places, then actions & controls, then status.
// ---------------------------------------------------------------------------

export const goldenIds = [
  'home', 'search', 'bell', 'chat', 'mail', 'user', 'calendar', 'clock', 'folder', 'file',
  'image', 'bookmark', 'heart', 'star', 'gear', 'globe', 'map-pin', 'phone', 'credit-card', 'chart-bar',
  'lock', 'lock-open', 'eye', 'eye-off', 'cloud', 'cloud-up', 'download', 'link', 'trash', 'copy',
  'pencil', 'share', 'filter', 'sliders-horizontal', 'external-link', 'log-out', 'refresh', 'play', 'pause',
  'x', 'check', 'plus', 'minus', 'chevron-right', 'arrow-right', 'menu', 'dots',
  'info', 'triangle-alert', 'sparkles',
] as const;

export type GoldenId = (typeof goldenIds)[number];
