import { defineIcon, line, part, roundedRect, type Ctx } from '@castalia/dsl';

/**
 * The layout family's board (UI units, centrelines): layout-dashboard's frame, square-check's square 3–21 at the
 * container reach (5). Dividers are main-weight strokes that run wall to wall and meet the frame in T-joints, as on
 * layout-dashboard and panel-left. Strips sit at panel-left's share, a third of the frame (`THIRDS`).
 */
export const BOARD = { x0: 3, y0: 3, x1: 21, y1: 21 } as const;

/** A third and two thirds of the way across the board (panel-left's PANEL_SHARE on the square). */
export const THIRDS = [9, 15] as const;

/**
 * Depth of a header strip (panels-top-left, layout-template): 5, a touch shallower than a third, so a title bar
 * reads as a bar rather than a row of a table.
 */
export const HEADER = 8;

/** A divider from (x0, y0) to (x1, y1), UI units. */
export type Divider = readonly [number, number, number, number];

/**
 * The board split by `dividers`. Solid (where an icon has one): the frame fills and the dividers are cut out a
 * stroke wide, so the cells read as filled tiles.
 */
export function board(ctx: Ctx, dividers: readonly Divider[]) {
  const { p, s, r } = ctx;
  const { x0, y0, x1, y1 } = BOARD;
  return {
    frame: part([roundedRect(...p(x0, y0), s(x1 - x0), s(y1 - y0), r.outer, { fill: true })]),
    dividers: part(dividers.map(([ax, ay, bx, by]) => line(p(ax, ay), p(bx, by), { knock: true }))),
  };
}

/**
 * Centreline gap between separate tiles (layout-grid, layout-list): a stroke of ink at every size, and never under
 * 3.5 so the tiles don't read as one frame cut by a divider.
 */
export const tileGap = ({ stroke, s }: Ctx): number => Math.max(3.5, 2 * (stroke / s(1)));

/**
 * Layout: the board with a sidebar a third wide on the left and the main area cut into two stacked panes. Solid:
 * the three panes fill, dividers cut out.
 */
export default defineIcon({
  id: 'layout',
  tier: 'lean',
  tags: ['layout', 'wireframe', 'structure', 'page', 'panes', 'interface'],
  category: 'layout',
  solid: true,
  parts: (ctx) => {
    const [a] = THIRDS;
    return board(ctx, [
      [a, BOARD.y0, a, BOARD.y1],
      [a, 12, BOARD.x1, 12],
    ]);
  },
});
