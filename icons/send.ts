import { defineIcon, line, part, polygon, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * The paper plane (UI units, centrelines), flying up and right: nose at `tip` in the top-right corner, its
 * two wings swept back to `left` and `low` (mirror images across the plane's axis, the diagonal from the
 * nose to the lower left), the tail notch on that axis at `notch`, `notch` along it from the nose. The
 * nose keeps a small joint (1.5); the wing tips the folder tab's 2; the notch eases in at 2.
 */
export const PLANE = { tip: [20.25, 3.75], left: [2.75, 10.5], low: [13.5, 21.25], notch: 9.5 } as const;

/** A point `d` along the plane's axis from the nose, towards the lower left (UI units). */
export const onAxis = (d: number): Vec => [PLANE.tip[0] - d * Math.SQRT1_2, PLANE.tip[1] + d * Math.SQRT1_2];

/** The plane's outline: one closed squircle polygon, `fill` in solid. */
export function plane({ p, s }: Ctx, options: { fill?: boolean } = {}): Element {
  const { tip, left, low, notch } = PLANE;
  return polygon(
    [[...p(...tip), s(1.5)], [...p(...low), s(2)], [...p(...onAxis(notch)), s(2)], [...p(...left), s(2)]],
    options,
  );
}

/**
 * The fold: the plane's crease from the tail notch up the axis into the nose, so the two wing faces read as
 * folded paper (without it, or stopped short, the outline reads as a map pointer). Knocked out in solid,
 * stopping a stroke short of the notch and well short of the nose, so the fill stays one piece.
 */
export function crease(ctx: Ctx): Element {
  const { p, solid } = ctx;
  const k = ctx.stroke / ctx.s(1);
  return line(p(...onAxis(PLANE.notch - (solid ? 1.5 * k : 0))), p(...onAxis(solid ? 3.5 + k : 0)), { knock: solid });
}

/**
 * Send: a paper plane flying up and right, wings swept back on either side of the axis, the crease running
 * from the tail notch up into the nose. Solid: filled, crease cut out. Hover: the plane darts forward.
 */
export default defineIcon({
  id: 'send',
  tier: 'standard',
  tags: ['paper plane', 'submit', 'message', 'post', 'deliver', 'sent'],
  category: 'communication',
  solid: true,
  parts: (ctx) => ({
    plane: part([plane(ctx, { fill: true }), crease(ctx)], { origin: ctx.p(12, 12) }),
  }),
  motion: { recipes: [nudge('plane', [Math.SQRT1_2, -Math.SQRT1_2])] },
});
