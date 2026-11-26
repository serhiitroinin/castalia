import { defineIcon, line, type Ctx, type Element } from '@castalia/dsl';
import { FILE, markedFile } from './file-check.ts';

/**
 * The table's rules (UI units). The page's sides and floor are the table's frame: a header rule across the
 * page 4.75 under the fold's floor (a stroke clear of it at 16) and two column rules below it, splitting
 * the page into thirds. Every cell keeps more than a stroke of counter at 16.
 */
const HEAD = FILE.foldY + 4.75;
const COLS = [FILE.l + (FILE.r - FILE.l) / 3, FILE.l + (2 * (FILE.r - FILE.l)) / 3];

function table({ p }: Ctx): Element[] {
  return [line(p(FILE.l, HEAD), p(FILE.r, HEAD)), ...COLS.map((x) => line(p(x, HEAD), p(x, FILE.b)))];
}

/**
 * File-excel: a spreadsheet, the sheet ruled into a table under the fold (a header rule and three columns)
 * with the page's own outline as the frame, rather than letters. A small framed table has no room for
 * cells under the fold at 16px; ruling the page does. No solid.
 */
export default defineIcon({
  id: 'file-excel',
  tier: 'standard',
  tags: ['spreadsheet', 'table', 'document', 'xlsx', 'sheet', 'data'],
  category: 'files',
  parts: (ctx) => markedFile(ctx, table(ctx), [12, (HEAD + FILE.b) / 2]),
});
