import { defineIcon, line, part, roundedRect } from '@castalia/dsl';
import { BOARD, tileGap } from './layout.ts';

/**
 * Layout-list: two list rows filling layout.ts's board, each a square tile (layout-grid's tile, a `tileGap` apart)
 * with one text line to its right, level with the tile's centre. One line per row keeps the lean budget (4) and
 * the 16px gap; a second line would crowd the tile. No solid.
 */
export default defineIcon({
  id: 'layout-list',
  tier: 'lean',
  tags: ['list', 'list view', 'rows', 'items', 'layout', 'feed'],
  category: 'layout',
  parts: (ctx) => {
    const { p, s, r } = ctx;
    const { x0, y0, x1 } = BOARD;
    const g = tileGap(ctx);
    const t = (x1 - x0 - g) / 2;
    const lx = x0 + t + g;
    const rows = [y0, y0 + t + g];
    return {
      tiles: part(rows.map((y) => roundedRect(...p(x0, y), s(t), s(t), r.inner))),
      text: part(rows.map((y) => line(p(lx, y + t / 2), p(x1, y + t / 2)))),
    };
  },
});
