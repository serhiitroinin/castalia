import { defineIcon, part, roundedRect, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { BOARD, tileGap } from './layout.ts';

/**
 * The grid's four tiles (UI units): side `t` and top-left corners, row by row (top left, top right, bottom left,
 * bottom right), filling layout.ts's board a `tileGap` apart. Shared by layout-grid and grid-x.
 */
export function gridTiles(ctx: Ctx): { t: number; at: Vec[] } {
  const { x0, y0, x1 } = BOARD;
  const g = tileGap(ctx);
  const t = (x1 - x0 - g) / 2;
  const xs = [x0, x0 + t + g];
  return { t, at: xs.flatMap((y) => xs.map((x): Vec => [x, y0 - x0 + y])) };
}

/** One grid tile at `at` (UI units, top left), side `t`: a squircle with the nested reach. */
export const gridTile = ({ p, s, r }: Ctx, at: Vec, t: number): Element => roundedRect(...p(...at), s(t), s(t), r.inner);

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
    const { t, at } = gridTiles(ctx);
    return { tiles: part(at.map((a) => gridTile(ctx, a, t)), { origin: ctx.p(12, 12) }) };
  },
});
