import { defineIcon, part, path } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { dashed, evenDashes } from './diamond.ts';
import { lassoLoop } from './lasso.ts';
import { pointer } from './mouse-pointer.ts';

/**
 * Lasso-select: lasso's loop drawn dashed (marching ants; diamond's even dashes, seven, six at 20, five at 16) with
 * mouse-pointer's arrow at 0.62 scale, its tip just inside the loop's lower right. The dashes are cut back a stroke
 * clear of the cursor, as drag-drop does. No solid.
 */
export default defineIcon({
  id: 'lasso-select',
  tier: 'standard',
  tags: ['lasso select', 'freeform selection', 'select area', 'marquee', 'selection', 'cursor'],
  category: 'design',
  parts: (ctx) => {
    const { s, stroke } = ctx;
    const k = stroke / s(1);
    const n = k > 2 ? 5 : k > 1.6 ? 6 : 7;
    const { head, tail } = pointer(ctx, { x: 12.5, y: 10.5, f: 0.62 });
    const ants = path(dashed(ctx, lassoLoop(ctx), (sp) => evenDashes(sp, n)));
    return {
      loop: part(clearOf(ctx, [ants], [head, tail], stroke)),
      head: part([head], { origin: ctx.p(12.5, 10.5) }),
      tail: part([tail], { origin: ctx.p(12.5, 10.5) }),
    };
  },
});
