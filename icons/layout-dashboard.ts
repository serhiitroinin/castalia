import { defineIcon, part, path, polyline, roundedRect } from '@castalia/dsl';

/**
 * Tiles (UI units) inside square-check's box (3–21, reach 5): a wide top tile down to 13.5 and a bottom row split
 * unequally at 10.5. The top tile carries a rising line chart, the thing that makes a split frame a dashboard.
 */
const SPLIT = { row: 13.5, column: 10.5 } as const;
/** Chart vertices: up, dip, up again, ending high at the right; kept a stroke clear of the frame and the row. */
const CHART = [
  [6.5, 10],
  [9.5, 7.5],
  [12.5, 9.5],
  [17.5, 6.5],
] as const;

/** Layout dashboard: a squircle board of unequal tiles, the big one holding a trend line. No solid. */
export default defineIcon({
  id: 'layout-dashboard',
  tier: 'lean',
  tags: ['dashboard', 'board', 'overview', 'analytics', 'widgets', 'tiles'],
  category: 'navigation',
  parts: ({ p, s, r }) => {
    const { row, column } = SPLIT;
    const [x0, y0] = p(3, row);
    const [x1] = p(21, row);
    const [cx, cy] = p(column, row);
    const [, cb] = p(column, 21);
    return {
      frame: part([roundedRect(...p(3, 3), s(18), s(18), r.outer)]),
      tiles: part([path(`M${x0} ${y0} H${x1} M${cx} ${cy} V${cb}`)]),
      chart: part([polyline(CHART.map(([x, y]) => p(x, y)))]),
    };
  },
});
