import { defineIcon, line, part, path, polyline, roundedRect, transformPath, type Ctx } from '@castalia/dsl';

/**
 * The bed family's shared measures (UI units, centrelines): a mattress from `top` to `base` (5 deep, reach 2), short
 * legs down to the floor, and pillows as soft bumps `pillow` high sitting on the mattress top. `bed` shows it
 * side-on; `bed-single` and `bed-double` show it from the foot end, where the width and the pillow count read.
 */
export const BED = { top: 12.5, base: 17.5, floor: 21.25, pillow: 4, head: 3.5 } as const;

/** A pillow (UI units): a soft bump on the mattress from `x0` to `x1`, its crown `BED.pillow` above the top. */
export function pillowD(x0: number, x1: number): string {
  const y = BED.top;
  const h = BED.pillow;
  const k = (x1 - x0) * 0.08;
  return `M${x0} ${y}C${x0 - k} ${y - h * 1.1} ${x1 + k} ${y - h * 1.1} ${x1} ${y}`;
}

/**
 * The bed from its foot end, `l` to `r`: a headboard rising to `BED.head` and running down into the mattress, the
 * mattress, one pillow per span in `pillows`, and two legs just inside the corners.
 */
export function footEnd(ctx: Ctx, l: number, r: number, pillows: readonly (readonly [number, number])[]) {
  const { p, s } = ctx;
  const { top, base, floor, head } = BED;
  return {
    headboard: part([
      polyline([
        [...p(l, top), 0],
        [...p(l, head), s(3.5)],
        [...p(r, head), s(3.5)],
        [...p(r, top), 0],
      ]),
    ]),
    mattress: part([roundedRect(...p(l, top), s(r - l), s(base - top), s(2))]),
    pillows: part(pillows.map(([a, b]) => path(transformPath(pillowD(a, b), { scale: s(1) })))),
    legs: part([line(p(l + 1.5, base), p(l + 1.5, floor)), line(p(r - 1.5, base), p(r - 1.5, floor))]),
  };
}

/**
 * Bed: side-on, the headboard post on the left rising to 3.5 and running down into the back leg, a low footboard
 * post on the right, the mattress between them, one pillow against the headboard and, from 20px, the edge of the
 * turned-back blanket. Solid: the mattress fills, the blanket edge cuts out.
 */
export default defineIcon({
  id: 'bed',
  tier: 'rich',
  tags: ['sleep', 'bedroom', 'hotel', 'rest', 'night', 'accommodation'],
  category: 'home',
  solid: true,
  parts: (ctx) => {
    const { p, s } = ctx;
    const { top, base, floor, head } = BED;
    const l = 3;
    const r = 21;
    return {
      frame: part([line(p(l, head), p(l, floor)), line(p(r, 9.5), p(r, floor))]),
      mattress: part([
        roundedRect(...p(l, top), s(r - l), s(base - top), s(2), { fill: true }),
        line(p(11.5, top), p(11.5, base), { knock: true, min: 20 }),
      ]),
      pillow: part([path(transformPath(pillowD(l, 9), { scale: s(1) }), { fill: true })]),
    };
  },
});
