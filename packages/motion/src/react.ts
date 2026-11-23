import type { MotionSpec, Trigger } from './types.js';

/** Shape of a Motion (motion.dev, React) variant map per part. */
export interface MotionReactPartVariants {
  readonly part: string;
  readonly style: { readonly originX: number; readonly originY: number };
  readonly variants: Readonly<Record<string, Readonly<Record<string, unknown>>>>;
}

export interface MotionReactOutput {
  /** Which prop drives each recipe: whileHover, animate (state), etc. */
  readonly triggers: Readonly<Record<string, Trigger>>;
  readonly parts: readonly MotionReactPartVariants[];
}

/**
 * Motion (React) generator.
 * TODO(phase-5): map tracks to `motion.g` variants (springs → `type: "spring"` with the preset,
 * curves → cubic-bezier arrays), triggers → whileHover / animate / repeat: Infinity,
 * draw → pathLength, and respect `useReducedMotion()`.
 */
export function generateMotionReact(_spec: MotionSpec): MotionReactOutput {
  throw new Error('generateMotionReact: not implemented yet (phase 5)');
}
