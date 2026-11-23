import type { MotionSpec } from './types.js';

export interface ReanimatedTrack {
  readonly part: string;
  readonly property: string;
  /** e.g. `withSequence(withTiming(15, {...}), withSpring(0, {...}))` */
  readonly worklet: string;
}

export interface ReanimatedOutput {
  readonly tracks: readonly ReanimatedTrack[];
}

/**
 * Reanimated (React Native / Expo) generator.
 * TODO(phase-5): emit `useAnimatedProps` per part for react-native-svg `G` elements,
 * springs → withSpring presets, curves → Easing.bezier, draw → strokeDashoffset,
 * and gate on `useReducedMotion()`.
 */
export function generateReanimated(_spec: MotionSpec): ReanimatedOutput {
  throw new Error('generateReanimated: not implemented yet (phase 5)');
}
