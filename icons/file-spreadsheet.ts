import { defineIcon, line, type Ctx, type Element } from '@castalia/dsl';
import { FILE, markedFile } from './file-check.ts';

/**
 * The grid (UI units, centrelines). The page's sides and floor frame it: two row rules wall to wall, the
 * first 4.5 under the fold's floor (a stroke clear at 16), the second halfway to the page floor, crossed by
 * one column rule down the middle that starts above the first row rule, so the rules cross rather than
 * meet in T's: a grid of cells, unlike file-excel's header and three columns. The second row rule ships
 * from 20: at 16 it would sit under a stroke of counter from the floor, and the cross alone still reads.
 */
const ROW1 = FILE.foldY + 4.5;
const ROW2 = (ROW1 + FILE.b) / 2;
const COL = 12;
const COL_TOP = FILE.foldY + 1.5;

function grid({ p }: Ctx): Element[] {
  return [
    line(p(FILE.l, ROW1), p(FILE.r, ROW1)),
    line(p(FILE.l, ROW2), p(FILE.r, ROW2), { min: 20 }),
    line(p(COL, COL_TOP), p(COL, FILE.b)),
  ];
}

/**
 * File-spreadsheet: a sheet of cells, the page ruled into a grid under the fold (two rows by two columns,
 * the column rule crossing both row rules) with the page's outline as the frame. No solid.
 */
export default defineIcon({
  id: 'file-spreadsheet',
  tier: 'standard',
  tags: ['document', 'table', 'grid', 'cells', 'sheet', 'data'],
  category: 'files',
  parts: (ctx) => markedFile(ctx, grid(ctx), [12, (ROW1 + FILE.b) / 2]),
});
