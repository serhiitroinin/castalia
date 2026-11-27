import { defineIcon, part, polygon, roundedRect } from '@castalia/dsl';
import { inkFill } from './square-half.ts';

/**
 * Shadow: a drop shadow. A rounded square (x, y 3–15, reach 3.5) in front; behind it, offset down and right to
 * 21, the solid edge of its shadow: an L of ink round its lower right, held a stroke of air off the square
 * (square-half's fill), its outer corner at the container reach. No solid.
 */
export default defineIcon({
  id: 'shadow',
  tier: 'standard',
  tags: ['drop shadow', 'box shadow', 'depth', 'elevation', 'effect', 'shade'],
  category: 'design',
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const k = stroke / s(1);
    const e = 15 + 2 * k + 0.25;
    const lo = 8;
    const hi = 21 - k / 2;
    const v = (x: number, y: number, r: number) => [...p(x, y), s(r)] as [number, number, number];
    const L = polygon([v(e, lo, 1.2), v(hi, lo, 1.5), v(hi, hi, 3.5), v(lo, hi, 1.5), v(lo, e, 1.2), v(e, e, 1.2)]);
    return {
      shape: part([roundedRect(...p(3, 3), s(12), s(12), s(3.5))]),
      shadow: part(inkFill(ctx, [L])),
    };
  },
});
