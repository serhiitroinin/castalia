import { defineIcon, line, part, polyline } from '@castalia/dsl';
import { BOARD } from './layout.ts';

/** The x: half an arm's diagonal run (square-x's 2.25) and its centre, a little further into the corner at 16. */
const X = { d: 2.25, c: 17.5, c16: 18 } as const;

/**
 * Grid-x: the layout family's board (3–21, container reach) ruled into a two-by-two grid by rules wall to wall
 * at 11 (so the freed corner is the roomier cell), with the bottom-right cell's outer walls gone and an x standing
 * where that corner was: the cell is taken out of the grid. One ruled board rather than loose tiles, so it reads
 * as a grid, not an apps launcher. The x keeps a stroke of air from both rules (further into the corner at 16).
 * No solid.
 */
export default defineIcon({
  id: 'grid-x',
  tier: 'standard',
  tags: ['remove cell', 'grid', 'delete', 'table', 'clear', 'cells'],
  category: 'layout',
  parts: ({ p, s, r, stroke }) => {
    const { x0, y0, x1, y1 } = BOARD;
    const m = 11;
    const c = stroke / s(1) > 2 ? X.c16 : X.c;
    const at = (dx: number, dy: number) => p(c + dx * X.d, c + dy * X.d);
    return {
      grid: part([
        polyline([p(m, y1), [...p(x0, y1), r.outer], [...p(x0, y0), r.outer], [...p(x1, y0), r.outer], p(x1, m)]),
        line(p(x0, m), p(x1, m)),
        line(p(m, y0), p(m, y1)),
      ]),
      x: part([line(at(-1, -1), at(1, 1)), line(at(1, -1), at(-1, 1))], { origin: p(c, c) }),
    };
  },
});
