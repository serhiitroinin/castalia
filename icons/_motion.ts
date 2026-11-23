import { amplitudes, type IconDefinition } from '@castalia/dsl';

/**
 * Shared motion recipes for the golden set. Every value is a rulebook token; the
 * helpers only fix the keyframe shapes so icons with the same gesture move alike.
 */
type Motion = NonNullable<IconDefinition['motion']>;
export type Recipe = Motion['recipes'][number];
type Trigger = Recipe['trigger'];

const { translate, rotate, scale } = amplitudes;

/** Out-and-back translate along `dir` (unit vector, UI units × the md amplitude). */
export function nudge(part: string, dir: readonly [number, number], trigger: Trigger = 'hover', name = 'nudge'): Recipe {
  const d = translate.md;
  return {
    name,
    trigger,
    tracks: [
      {
        part,
        property: 'translate',
        duration: 'md',
        easing: 'ease.in-out',
        keyframes: [
          { at: 0, value: [0, 0] },
          { at: 0.45, value: [dir[0] * d, dir[1] * d] },
          { at: 1, value: [0, 0] },
        ],
      },
    ],
  };
}

/** Small damped rotation about the part origin (a tap, a ring, a scribble). */
export function wiggle(part: string, trigger: Trigger = 'hover', name = 'wiggle'): Recipe {
  const a = rotate.sm;
  return {
    name,
    trigger,
    tracks: [
      {
        part,
        property: 'rotate',
        duration: 'md',
        easing: 'ease.out',
        keyframes: [
          { at: 0, value: 0 },
          { at: 0.3, value: -a },
          { at: 0.65, value: a / 2 },
          { at: 1, value: 0 },
        ],
      },
    ],
  };
}

/** Scale pop: confirms a state change. `parts` pop together (or staggered). */
export function pop(parts: readonly string[], trigger: Trigger = 'state', name = 'pop', stagger?: number): Recipe {
  return {
    name,
    trigger,
    ...(stagger ? { stagger } : {}),
    tracks: parts.map((part) => ({
      part,
      property: 'scale' as const,
      duration: 'sm' as const,
      easing: 'ease.back-out' as const,
      keyframes: [
        { at: 0, value: 1 - scale.md },
        { at: 1, value: 1 },
      ],
    })),
  };
}

/** Draw-on: strokes write themselves in order. */
export function drawOn(parts: readonly string[], trigger: Trigger = 'reveal', name = 'draw', stagger = 90): Recipe {
  return {
    name,
    trigger,
    stagger,
    tracks: parts.map((part) => ({
      part,
      property: 'draw' as const,
      duration: 'lg' as const,
      easing: 'ease.out' as const,
      keyframes: [
        { at: 0, value: 0 },
        { at: 1, value: 1 },
      ],
    })),
  };
}

/** Rotation from 0 to `deg` (turns, morph hints). */
export function turn(part: string, deg: number, trigger: Trigger = 'state', name = 'turn'): Recipe {
  return {
    name,
    trigger,
    tracks: [
      {
        part,
        property: 'rotate',
        duration: 'md',
        easing: 'ease.out',
        keyframes: [
          { at: 0, value: 0 },
          { at: 1, value: deg },
        ],
      },
    ],
  };
}

/** Track: fade a part out (the part that leaves in a morph). */
export function fadeOut(part: string): Recipe['tracks'][number] {
  return {
    part,
    property: 'opacity',
    duration: 'sm',
    easing: 'ease.out',
    keyframes: [
      { at: 0, value: 1 },
      { at: 1, value: 0 },
    ],
  };
}

/** Status loop: parts pulse in sequence (typing dots, twinkle). */
export function pulse(parts: readonly string[], property: 'opacity' | 'scale' = 'opacity', name = 'pulse'): Recipe {
  const low = property === 'opacity' ? 0.35 : 1 - scale.lg;
  return {
    name,
    trigger: 'loop',
    stagger: 150,
    tracks: parts.map((part) => ({
      part,
      property,
      duration: 'xl' as const,
      easing: 'ease.in-out' as const,
      keyframes: [
        { at: 0, value: 1 },
        { at: 0.5, value: low },
        { at: 1, value: 1 },
      ],
    })),
  };
}
