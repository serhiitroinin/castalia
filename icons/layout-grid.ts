import { defineIcon, part, roundedRect } from '@castalia/dsl';
import { BOARD, tileGap } from './layout.ts';

/**
 * Layout-grid: four equal squircle tiles filling layout.ts's board (3–21), a `tileGap` apart (a stroke of ink at
 * every size). Separate tiles, not the board cut by a cross, so it reads as a grid view of items rather than a
 * window; the tiles take the nested reach (3.5), clamped on the smaller 16px tiles. No solid.
 */
export default defineIcon({
  id: 'layout-grid',
  tier: 'lean',
  tags: ['grid', 'grid view', 'tiles', 'apps', 'gallery', 'squares'],
  category: 'layout',
  parts: (ctx) => {
    const { p, s, r } = ctx;
    const { x0, y0, x1 } = BOARD;
    const g = tileGap(ctx);
    const t = (x1 - x0 - g) / 2;
    const at = [x0, x0 + t + g];
    return {
      tiles: part(at.flatMap((y) => at.map((x) => roundedRect(...p(x, y0 - x0 + y), s(t), s(t), r.inner))), {
        origin: p(12, 12),
      }),
    };
  },
});
