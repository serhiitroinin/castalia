import { defineIcon, line, part, type Ctx } from '@castalia/dsl';
import { arrowBox } from './square-arrow-right.ts';

/**
 * The spreadsheet "vertical align" mark: square-check's cell box (3–21, reach 5) with two text rows pushed against one
 * edge, the rest of the cell empty. Rows sit 4.5 in from the edge and 4.5 apart (a stroke of gap at 16), set like a
 * paragraph: the first 9 long, the second 5.5, both from x 7.5. `edge` 'top' or 'bottom'. No arrow, so it can't read as upload / download,
 * and a closed cell, so it can't read as align-start-horizontal's boxes on a guide.
 */
export function cellRows(ctx: Ctx, edge: 'top' | 'bottom') {
  const { p } = ctx;
  const [y0, y1] = edge === 'top' ? [7.5, 12] : [12, 16.5];
  return {
    cell: arrowBox(ctx),
    rows: part([line(p(7.5, y0), p(16.5, y0)), line(p(7.5, y1), p(13, y1))]),
  };
}

/** Align top: a cell with its text rows pushed to the top edge. Outline only. */
export default defineIcon({
  id: 'align-top',
  tier: 'lean',
  tags: ['flush top', 'vertical alignment', 'top edge', 'cell', 'layout', 'arrange'],
  category: 'text-editing',
  parts: (ctx) => cellRows(ctx, 'top'),
});
