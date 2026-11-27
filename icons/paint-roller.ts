import { defineIcon, part, polyline, roundedRect } from '@castalia/dsl';
import { inkFill } from './square-half.ts';

/**
 * Paint-roller: the roller cover across the top (from x 3, y 3 to 9.5, reach 2; at 16 all moved down 0.75 to balance the short grip), its frame leaving the
 * right end, running round the cover's corner a stroke of air clear of it, back along under it to the centre line and
 * down into the handle grip, a short filled bar (square-half's fill) from 2.5 below the bend (2 at 16) to y 21. No solid.
 */
export default defineIcon({
  id: 'paint-roller',
  tier: 'standard',
  tags: ['roller', 'paint', 'wall paint', 'decorate', 'format painter', 'fill'],
  category: 'design',
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const k = stroke / s(1);
    const fx = 22 - k / 2 - 0.25;
    const rr = fx - 2 * k - 0.1;
    const top = k > 2 ? 3.75 : 3;
    const rb = top + 6.5;
    const fy = rb + 2 * k + 0.1;
    const my = (top + rb) / 2;
    const gt = fy + (k > 2 ? 2 : 2.5);
    const v = (x: number, y: number, r: number) => [...p(x, y), s(r)] as [number, number, number];
    return {
      roller: part([roundedRect(...p(3, top), s(rr - 3), s(rb - top), s(2))]),
      frame: part([polyline([p(rr, my), v(fx, my, 1.5), v(fx, fy, 1.5), v(12, fy, 1.5), p(12, gt)])]),
      grip: part(inkFill(ctx, [roundedRect(...p(10.75, gt), s(2.5), s(21 - k / 2 - gt), s(1.2))])),
    };
  },
});
