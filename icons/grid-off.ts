import { defineIcon, elementGeometry, geometry as G, line, part, path, roundedRect, type Vec } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { BOARD, THIRDS } from './layout.ts';

/** Extra air (UI units) between the slash's ends and the board, past the badge gap (square-off's). */
const AIR = 1;

/**
 * Grid-off: the layout family's board (3–21, container reach), whole, ruled into a three-by-three grid at the
 * thirds, with the `off` slash on the family's full diagonal (the line of `badge('off')`) cut back clear of the
 * board as square-off's is. The rules stop a stroke of air short of the slash on both sides, so the two corner
 * cells it misses stay whole (stubs under 1.5 left on the board edge are dropped) and the board keeps reading as a grid at 16. No solid.
 */
export default defineIcon({
  id: 'grid-off',
  tier: 'standard',
  tags: ['grid off', 'hide grid', 'no grid', 'grid', 'snap', 'disabled'],
  category: 'layout',
  parts: (ctx) => {
    const { p, s, r, grid, stroke } = ctx;
    const { x0, y0, x1, y1 } = BOARD;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const gap = Math.max(grid.badge.gap, stroke);
    const board = roundedRect(...p(x0, y0), s(x1 - x0), s(y1 - y0), r.outer);
    const [outline] = elementGeometry(board, grid);
    const offBoard = (q: Vec): boolean => G.nearestOnSubpath(outline!, q).distance < gap + stroke + s(AIR);
    const [full] = elementGeometry(line([a, a], [b, b]), grid);
    const slash = G.removeIntervals(full!, G.insideIntervals(full!, offBoard)).filter((sp) => G.subpathLength(sp) >= s(2));
    const nearSlash = (q: Vec): boolean => Math.abs(q[0] - q[1]) / Math.SQRT2 < gap + stroke;
    // Each rule minus the stretch near the slash; nubs shorter than 1.5 left on the board edge are dropped.
    const rules = THIRDS.flatMap((t) => [line(p(x0, t), p(x1, t)), line(p(t, y0), p(t, y1))])
      .flatMap((el) => elementGeometry(el, grid))
      .flatMap((sp) => G.removeIntervals(sp, G.insideIntervals(sp, nearSlash)))
      .filter((sp) => G.subpathLength(sp) >= s(1.5));
    return {
      grid: part([board, path(G.subpathsToD(rules))], { origin: p(12, 12) }),
      off: part(slash.map((sp) => path(G.subpathToD(sp)))),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
