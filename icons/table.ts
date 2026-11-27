import { defineIcon, line, part, roundedRect, type Ctx } from '@castalia/dsl';
import { PANEL_FRAME } from './panel-left.ts';

/**
 * The table family's grid (UI units, centrelines): panel-left's landscape frame (3–21 × 4.5–19.5 at the container
 * reach), a header rule at `TABLE.head` and one body rule at `TABLE.body`, both wall to wall, and one column rule down
 * the middle. Landscape keeps it clear of the common square three-by-two table. Rows are 4.5 / 5.25 / 5.25 deep: at 16px still a stroke of air.
 */
export const TABLE = { head: 9, body: 14.25, column: 12 } as const;

/** Which bands the column rule crosses: header, upper body row, lower body row. */
export type ColumnSpan = readonly ['head' | 'upper' | 'lower', ...('head' | 'upper' | 'lower')[]];

const BAND = {
  head: [PANEL_FRAME.y0, TABLE.head],
  upper: [TABLE.head, TABLE.body],
  lower: [TABLE.body, PANEL_FRAME.y1],
} as const;

/**
 * The table grid with the column rule drawn through `bands` (contiguous runs join into one line). Solid (table
 * only): the frame fills and the rules are cut out, so the cells read as filled tiles.
 */
export function tableGrid(ctx: Ctx, bands: ColumnSpan = ['head', 'upper', 'lower']) {
  const { p, s, r } = ctx;
  const { x0, y0, x1, y1 } = PANEL_FRAME;
  const order = ['head', 'upper', 'lower'] as const;
  const runs: [number, number][] = [];
  for (const b of order) {
    if (!bands.includes(b)) continue;
    const [a, z] = BAND[b];
    const last = runs.at(-1);
    if (last && last[1] === a) last[1] = z;
    else runs.push([a, z]);
  }
  const x = TABLE.column;
  return {
    frame: part([roundedRect(...p(x0, y0), s(x1 - x0), s(y1 - y0), r.outer, { fill: true })]),
    rules: part([
      line(p(x0, TABLE.head), p(x1, TABLE.head), { knock: true }),
      line(p(x0, TABLE.body), p(x1, TABLE.body), { knock: true }),
      ...runs.map(([a, z]) => line(p(x, a), p(x, z), { knock: true })),
    ]),
  };
}

/** Table: the full grid, a header row over two body rows, two columns. Solid: cells fill, rules cut out. */
export default defineIcon({
  id: 'table',
  tier: 'standard',
  tags: ['table', 'grid', 'data', 'rows', 'columns', 'spreadsheet'],
  category: 'layout',
  solid: true,
  parts: (ctx) => tableGrid(ctx),
});
