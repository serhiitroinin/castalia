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
/** UI pixel sizes that ship as separate, pixel-snapped drawings (Display is the 48 drawing). */
export type PixelSize = 16 | 20 | 24;
export const pixelSizes: readonly PixelSize[] = [16, 20, 24];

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
}

/**
 * Squircle corners (v2): the corner curve starts `reach` (the vertex radius) along each edge, and both
 * Bézier handles run `handle` of the way from there to the vertex. The reach shrinks to at most
 * `fit` of the shorter edge, so small shapes keep a straight run.
 */
export const squircle = { handle: 0.8, fit: 0.45 } as const;

/** Main stroke per UI pixel size, in 24-unit space: 1.5 physical px at 16, 20 and 24. */
export const pixelStroke: Readonly<Record<PixelSize, number>> = { 16: 2.25, 20: 1.8, 24: 1.5 };

/** Solid variant: a `heavy` element (the solid search handle) is drawn at this × the main stroke. */
export const heavyFactor = 2;

const UI_STROKE = 1.5;

export const ui: GridTokens = {
  size: 'ui',
  viewBox: 24,
  padding: 2,
  live: 20,
  stroke: UI_STROKE,
  hairline: null,
  scale: 1,
  keylines: { circle: 20, square: 18, portrait: [16, 20], landscape: [20, 16] },
  // Squircle reaches: containers 5, nested shapes 3.5, small joints (folder tab, file fold) 1.2.
  radii: { outer: 5, inner: 3.5, detail: 1.2 },
  minGap: 1.5,
  // Dots are zero-length round-capped strokes: radius = half the stroke.
  dot: UI_STROKE / 2,
  badge: { center: [18, 18], radius: 3, gap: 1.5 },
};

/** The 48 drawing is the 24 drawing doubled, with a lighter stroke (1.25 in 24-unit space). */
export const display: GridTokens = {
  size: 'display',
  viewBox: 48,
  padding: 4,
  live: 40,
  stroke: 2.5,
  hairline: 1.25,
  scale: 2,
  keylines: { circle: 40, square: 36, portrait: [32, 40], landscape: [40, 32] },
  radii: { outer: ui.radii.outer * 2, inner: ui.radii.inner * 2, detail: ui.radii.detail * 2 },
  minGap: 2.5,
  dot: 1.25,
  badge: { center: [36, 36], radius: 6, gap: 2.4 },
};

export const grids: Readonly<Record<Size, GridTokens>> = { ui, display };

/** The UI grid for one pixel size: that size's stroke, and dots at half of it. */
export function pixelGrid(px: PixelSize): GridTokens {
  const stroke = pixelStroke[px];
  return { ...ui, stroke, dot: stroke / 2, minGap: stroke };
}

/** Squircle reaches a construction may use, in UI units (×scale at Display). Folder corners use 3.5 / 4.5. */
export const reaches = [1.2, 1.5, 2, 3.5, 4.5, 5] as const;

/** Every radius a construction may use at a given size (0 = sharp). */
export function allowedRadii(size: Size): readonly number[] {
  return [0, ...reaches.map((r) => r * grids[size].scale)];
}

/** Every stroke width a compiled SVG may contain at a given size (and UI pixel size). */
export function allowedStrokeWidths(size: Size, px?: PixelSize | null): readonly number[] {
  const g = size === 'ui' && px ? pixelGrid(px) : grids[size];
  const base = g.hairline === null ? [g.stroke] : [g.stroke, g.hairline];
  return [...base, g.stroke * heavyFactor];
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
   * v2 pixel snapping (docs/design-statement.md): anchor coordinates (horizontal / vertical lines,
   * axis-aligned curve ends, subpath extremes, dots) move to `offset + k·step` device px, where a
   * 1.5px stroke's centre line is crisp. Anchors closer than `cluster` units snap together; distinct
   * anchors that round to the same spot are pushed one step apart. Other points warp linearly between.
   */
  snap: { step: 0.5, offset: 0.25, cluster: 0.12 },
  /**
   * Ink density (geometric ink coverage of the 24 canvas, 0..1).
   * - `neighbours`: an icon is compared with the median of its k seed-set neighbours of closest footprint.
   * - `band`: allowed ratio to that median (lint warning outside it). Wide on purpose: a check and a
   *   globe share a footprint but not a structure, so in-set density only flags 2× outliers. The climb
   *   L1 gate holds the 16px drawing to the seed-set median more tightly.
   */
  density: { neighbours: 6, band: [0.5, 1.7] },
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
// Seed set: the 12 icons that define the v2 style (docs/design-statement.md).
// Gallery order: objects & places, then actions & controls, then status.
// ---------------------------------------------------------------------------

export const goldenIds = [
  'search', 'file', 'folder', 'calendar', 'mail', 'bell',
  'user', 'gear', 'heart', 'pencil', 'triangle-alert', 'arrow-right',
] as const;

export type GoldenId = (typeof goldenIds)[number];
