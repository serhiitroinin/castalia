import { defineIcon, line, type Ctx, type Element } from '@castalia/dsl';
import { FILE_MARK_C, fileMarkArm, knockIf, markedFile } from './file-check.ts';

/**
 * circle-plus's mark on the sheet (as clipboard-plus's `boardPlus`), arms `fileMarkArm` centred under the
 * fold; `minus` keeps only the bar. Knocked out of the filled page in solid.
 */
export function sheetPlus(ctx: Ctx, minus = false): Element[] {
  const { p } = ctx;
  const [x, y] = FILE_MARK_C;
  const a = fileMarkArm(ctx);
  const h = line(p(x - a, y), p(x + a, y), knockIf(ctx));
  return minus ? [h] : [h, line(p(x, y - a), p(x, y + a), knockIf(ctx))];
}

/**
 * File-plus: the sheet with circle-plus's plus centred under the fold (arms 3.5 / 2.9 / 2 at 24 / 20 / 16,
 * a stroke clear of the sides and the floor). New document. Solid: the filled sheet with the plus cut out.
 */
export default defineIcon({
  id: 'file-plus',
  tier: 'standard',
  tags: ['document', 'add', 'new', 'create', 'insert', 'plus'],
  category: 'files',
  solid: true,
  parts: (ctx) => markedFile(ctx, sheetPlus(ctx)),
});
