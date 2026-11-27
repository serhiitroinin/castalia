import { defineIcon, line, part } from '@castalia/dsl';
import { gridTile, gridTiles } from './layout-grid.ts';

/** The x's half diagonal run (square-x's 2.25). */
const D = 2.25;

/**
 * Grid-x: layout-grid's four tiles with the bottom-right tile taken out and an x standing centred in its place:
 * the cell is removed from the grid. Same tiles, gap and reach as layout-grid, so the pair reads as one family.
 * No solid.
 */
export default defineIcon({
  id: 'grid-x',
  tier: 'standard',
  tags: ['remove cell', 'grid', 'delete', 'table', 'clear', 'cells'],
  category: 'layout',
  parts: (ctx) => {
    const { p } = ctx;
    const { t, at } = gridTiles(ctx);
    const [cx, cy] = [at[3]![0] + t / 2, at[3]![1] + t / 2];
    const q = (dx: number, dy: number) => p(cx + dx * D, cy + dy * D);
    return {
      grid: part(at.slice(0, 3).map((a) => gridTile(ctx, a, t)), { origin: p(12, 12) }),
      x: part([line(q(-1, -1), q(1, 1)), line(q(1, -1), q(-1, 1))], { origin: p(cx, cy) }),
    };
  },
});
