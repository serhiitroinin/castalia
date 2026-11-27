import { circle, defineIcon, dot, line, part, polyline, roundedRect, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/** True at 16px (stroke 2.25 in 24-unit space). */
export const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/**
 * A key lying on the rising diagonal, in UI units: the bow (a rounded square of half-side `half`, or a ring of
 * radius `r`) centred on `c`, a shaft from the bow to `tip`, a tooth bent off the tip (reach 1.2) `tooth` long,
 * and an optional second tooth `second.at` back along the shaft. Teeth hang to the lower right.
 */
export interface KeySpec {
  readonly bow: { readonly kind: 'square'; readonly half: number; readonly reach: number } | { readonly kind: 'round'; readonly r: number };
  readonly c: Vec;
  readonly tip: Vec;
  readonly tooth: number;
  readonly second?: { readonly at: number; readonly len: number; readonly min?: 16 | 20 | 24 };
  /** Smallest pixel size the hole in the bow ships at; omit for no hole. */
  readonly hole?: 16 | 20 | 24;
}

/** key: a squarish bow low left (9.5 across, reach 3.5) and two teeth. */
export const KEY: KeySpec = {
  bow: { kind: 'square', half: 4.75, reach: 3.5 },
  c: [7.5, 15.5],
  tip: [19.75, 4],
  tooth: 3,
  second: { at: 3.75, len: 2.25, min: 20 },
  hole: 20,
};

/**
 * The key as elements: `bow` (fills for a solid, with its hole cut out) and `blade` (shaft and teeth). The
 * shaft leaves a square bow at its corner (a little inside the rounded corner, so the joint is clean) and a
 * round bow at its rim.
 */
export function keyShape(ctx: Ctx, spec: KeySpec = KEY, { fill = false }: { fill?: boolean } = {}): { bow: Element[]; blade: Element[] } {
  const { p, s, solid } = ctx;
  const { c, tip, tooth, bow } = spec;
  const len = Math.hypot(tip[0] - c[0], tip[1] - c[1]);
  const u: Vec = [(tip[0] - c[0]) / len, (tip[1] - c[1]) / len];
  const n: Vec = [-u[1], u[0]];
  const along = (q: Vec, d: number, v: Vec = u): Vec => [q[0] + v[0] * d, q[1] + v[1] * d];
  const startD = bow.kind === 'round' ? bow.r : Math.SQRT2 * (bow.half - 0.3 * bow.reach);
  const start = along(c, startD);
  const bowEl =
    bow.kind === 'round'
      ? circle(p(...c), s(bow.r), { fill })
      : roundedRect(...p(c[0] - bow.half, c[1] - bow.half), s(2 * bow.half), s(2 * bow.half), s(bow.reach), { fill });
  const blade: Element[] = [polyline([p(...start), [...p(...tip), s(1.2)], p(...along(tip, tooth, n))])];
  if (spec.second) {
    const at = along(tip, -spec.second.at);
    blade.push(line(p(...at), p(...along(at, spec.second.len, n)), spec.second.min ? { min: spec.second.min } : {}));
  }
  const hole = spec.hole ? [dot(p(...c), undefined, { knock: solid && fill, min: spec.hole })] : [];
  return { bow: [bowEl, ...hole], blade };
}

/** The key's parts: the bow and the blade, both turning about the bow's centre. */
export function keyParts(ctx: Ctx, spec: KeySpec = KEY, options: { fill?: boolean } = {}) {
  const { bow, blade } = keyShape(ctx, spec, options);
  const origin = ctx.p(...spec.c);
  return { bow: part(bow, { origin }), blade: part(blade, { origin }) };
}

/**
 * Key: a key on the rising diagonal, a soft square bow low left with a hole (from 20px), the shaft running up
 * to two teeth (one from 20px). key-round swaps in a ring bow; key-square boxes a smaller one. Solid: the bow
 * fills, its hole cut out. Motion: the blade pushes in on hover.
 */
export default defineIcon({
  id: 'key',
  tier: 'standard',
  tags: ['password', 'access', 'unlock', 'credentials', 'login', 'secret'],
  category: 'security',
  solid: true,
  parts: (ctx) => keyParts(ctx, KEY, { fill: true }),
  motion: { recipes: [nudge('blade', [0.7071, -0.7071], 'hover', 'insert')] },
});
