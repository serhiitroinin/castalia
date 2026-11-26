import { defineIcon, line, type Ctx, type Element } from '@castalia/dsl';
import { knockIf } from './clipboard-check.ts';
import { copyParts, FRONT_C, sheetArm } from './copy-check.ts';

/** clipboard-plus's mark on the front sheet (`minus` keeps only the bar). */
export function sheetPlus(ctx: Ctx, minus = false): Element[] {
  const { p } = ctx;
  const a = sheetArm(ctx);
  const [x, y] = FRONT_C;
  const h = line(p(x - a, y), p(x + a, y), knockIf(ctx));
  return minus ? [h] : [h, line(p(x, y - a), p(x, y + a), knockIf(ctx))];
}

/**
 * Copy-plus: copy.ts's two sheets with circle-plus's mark centred on the front sheet (arms 3.25 / 2.65 /
 * 1.75 at 24 / 20 / 16, a stroke clear of the sheet). Solid: the front sheet filled, plus cut out.
 */
export default defineIcon({
  id: 'copy-plus',
  tier: 'standard',
  tags: ['duplicate', 'clone', 'add', 'new', 'create', 'plus'],
  category: 'files',
  solid: true,
  parts: (ctx) => copyParts(ctx, sheetPlus(ctx)),
});
