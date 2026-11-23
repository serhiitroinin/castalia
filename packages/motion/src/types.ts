import type { DurationToken, EasingToken, MotionCharacter } from '@castalia/rulebook';

export type Vec2 = readonly [number, number];

/** When a recipe plays. */
export type Trigger =
  /** Pointer hover on the icon (CSS: `svg:hover`). */
  | 'hover'
  /** Toggled state, e.g. selected / on (CSS: `.is-active`). */
  | 'state'
  /** Status loop while busy (CSS: `.is-loading`, infinite). */
  | 'loop'
  /** Plays once when the icon mounts. */
  | 'once'
  /** Draw-on reveal when the icon mounts (CSS: plays once, `draw` tracks). */
  | 'reveal';

export type TrackProperty = 'rotate' | 'translate' | 'scale' | 'opacity' | 'draw';

/**
 * Keyframe value units:
 * - rotate: degrees (clockwise positive)
 * - translate: [dx, dy] in UI grid units (generators scale for Display)
 * - scale: factor (1 = rest)
 * - opacity: 0..1
 * - draw: fraction of the path drawn, 0..1
 */
export type KeyframeValue = number | Vec2;

export interface Keyframe {
  /** Offset in the track, 0..1. */
  readonly at: number;
  readonly value: KeyframeValue;
}

export interface Track {
  readonly part: string;
  readonly property: TrackProperty;
  readonly keyframes: readonly Keyframe[];
  readonly duration: DurationToken;
  readonly easing: EasingToken;
  /** Extra delay in ms before this track starts. */
  readonly delay?: number;
}

export interface Recipe {
  readonly name: string;
  readonly trigger: Trigger;
  readonly tracks: readonly Track[];
  /** Delay in ms added per track index (track i starts at i * stagger). */
  readonly stagger?: number;
  /** Iterations; defaults to 1, or infinite for `loop`. */
  readonly iterations?: number | 'infinite';
  /**
   * Motion character (`precise` | `playful`). Tracks must then use the character's
   * duration and easing tokens; alternatives for one gesture share a trigger.
   */
  readonly character?: MotionCharacter;
}

/** Explicit morph pair: parts of one icon map onto parts of another (state transitions). */
export interface MorphPair {
  /** Target icon id. */
  readonly to: string;
  readonly parts: readonly { readonly from: string; readonly to: string }[];
}

/** What an icon author writes in `defineIcon({ motion })`. */
export interface MotionInput {
  readonly recipes: readonly Recipe[];
  readonly morphs?: readonly MorphPair[];
}

export interface MotionPart {
  /** Transform origin in grid units of the spec's size. */
  readonly origin: Vec2;
  /** Approximate total stroke length of the part (grid units). */
  readonly pathLength: number;
}

/** Full per-icon motion spec (`<id>.motion.json`). Environment-agnostic. */
export interface MotionSpec {
  readonly $schema?: string;
  readonly version: 1;
  readonly icon: string;
  readonly size: 'ui' | 'display';
  readonly viewBox: number;
  readonly parts: Readonly<Record<string, MotionPart>>;
  readonly recipes: readonly Recipe[];
  readonly morphs?: readonly MorphPair[];
}
