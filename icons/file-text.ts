import { defineIcon, line, part, type Ctx, type Element } from '@castalia/dsl';
import { fileSheet, is16, strokeK } from './file-check.ts';

/**
 * The text lines (UI units, centrelines, from x 8 as file.ts's). At 24 three lines at file.ts's rows
 * (12.5, 15.5, 18.5), the first two full (to 16) and the last short (13): a stroke of counter between
 * rows. At 20 and 16 the stroke leaves room for two rows, 4.5 apart, the first short so it stays a stroke
 * clear of the fold's floor at 16.
 */
function lines(ctx: Ctx): Element[] {
  const { p } = ctx;
  const knock = ctx.solid ? ({ knock: true } as const) : {};
  const rows: [number, number][] =
    strokeK(ctx) > 1.6 ? (is16(ctx) ? [[12.5, 12.5], [17, 16]] : [[12.5, 16], [16.75, 13]]) : [[12.5, 16], [15.5, 16], [18.5, 13]];
  return rows.map(([y, x]) => line(p(8, y), p(x, y), knock));
}

/**
 * File-text: file.ts's sheet with its text lines kept at every size (file.ts drops them below 24), fuller:
 * three rows at 24, two at 20 and 16. Solid: the filled sheet with the fold and lines cut out.
 */
export default defineIcon({
  id: 'file-text',
  tier: 'standard',
  tags: ['document', 'page', 'article', 'note', 'text', 'lines'],
  category: 'files',
  solid: true,
  parts: (ctx) => ({ page: part(fileSheet(ctx)), text: part(lines(ctx)) }),
});
