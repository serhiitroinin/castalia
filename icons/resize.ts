import { defineIcon, part, path, roundedRect } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';
import { clearOf } from './camera.ts';
import { dashed } from './diamond.ts';

/**
 * Resize: a small box in the lower left grows into the full 3–21 box. The small box (3–11, reach 3.5) is drawn
 * solid; the full box it becomes is dashed (square-dashed's rhythm) and cut back a stroke clear of it, and a
 * diagonal arrow (arrow-up's head, wing 2.75) runs from the small box's corner out toward the big one's. No solid.
 */
export default defineIcon({
  id: 'resize',
  tier: 'standard',
  tags: ['scale', 'resize', 'enlarge', 'grow', 'dimensions', 'size'],
  category: 'design',
  parts: (ctx) => {
    const { p, s, r, stroke } = ctx;
    const small = roundedRect(...p(3, 13), s(8), s(8), s(3.5));
    const big = path(dashed(ctx, roundedRect(...p(3, 3), s(18), s(18), r.outer)));
    return {
      target: part(clearOf(ctx, [big], [small], stroke)),
      box: part([small]),
      arrow: part(arrowBetween(ctx, [13, 11], [16.5, 7.5], 2.75)),
    };
  },
});
