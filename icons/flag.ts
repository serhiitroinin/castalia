import { defineIcon, line, part, path, type Ctx, type Element } from '@castalia/dsl';
import { wiggle } from './_motion.ts';

/** Pole on x = 5.5; the cloth hangs 9 deep from it and flies to x = 20, its edges one wave of amplitude 1.25. */
const POLE_X = 5.5;
const FLY_X = 20;
const DEPTH = 9;
const AMP = 1.25;
const top = (x: number): number => 4.75 + AMP * Math.sin((2 * Math.PI * (x - POLE_X)) / (FLY_X - POLE_X));

/**
 * The waving cloth as one closed shape: the top edge a single sine wave (dips, then lifts towards the
 * fly), the bottom edge the same wave 9 lower, the fly end straight with its corners eased (radius 1),
 * the hoist on the pole's centreline.
 */
export function cloth({ p }: Ctx, options: Element['options'] = {}): Element {
  const pt = (x: number, y: number): string => p(x, y).map((v) => +v.toFixed(3)).join(' ');
  const steps = 24;
  const xs = Array.from({ length: steps + 1 }, (_, i) => POLE_X + ((FLY_X - 1 - POLE_X) * i) / steps);
  const d = [
    `M${pt(POLE_X, top(POLE_X))}`,
    ...xs.slice(1).map((x) => `L${pt(x, top(x))}`),
    `Q${pt(FLY_X, top(FLY_X))} ${pt(FLY_X, top(FLY_X) + 1)}`,
    `L${pt(FLY_X, top(FLY_X) + DEPTH - 1)}`,
    `Q${pt(FLY_X, top(FLY_X) + DEPTH)} ${pt(FLY_X - 1, top(FLY_X - 1) + DEPTH)}`,
    ...xs.slice(0, -1).reverse().map((x) => `L${pt(x, top(x) + DEPTH)}`),
    'Z',
  ].join('');
  return path(d, options);
}

/** The pole, from just above the cloth (or from `from`) to the foot of the live area. */
export function pole({ p }: Ctx, from = 3): Element {
  return line(p(POLE_X, from), p(POLE_X, 21));
}

/**
 * Flag parts shared with flag-off. `hoisted` starts the pole at the cloth's top corner instead of above
 * it (flag-off, where the slash crosses the pole's top).
 */
export function flagParts(ctx: Ctx, hoisted = false) {
  const { p } = ctx;
  return {
    pole: part([pole(ctx, hoisted ? top(POLE_X) : 3)]),
    cloth: part([cloth(ctx, { fill: true })], { origin: p(POLE_X, top(POLE_X)) }),
  };
}

/**
 * Flag: a waving cloth on a pole. Solid: the cloth filled. Motion: the cloth sways from the pole on hover.
 */
export default defineIcon({
  id: 'flag',
  tier: 'standard',
  tags: ['report', 'mark', 'milestone', 'country', 'goal', 'flagged'],
  category: 'status',
  solid: true,
  parts: (ctx) => flagParts(ctx),
  motion: { recipes: [wiggle('cloth', 'hover', 'wave')] },
});
