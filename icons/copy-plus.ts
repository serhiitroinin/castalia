import { defineIcon, line, type Ctx, type Element } from '@castalia/dsl';
import { knockIf } from './clipboard-check.ts';
import { cornerGlyph } from './_badge.ts';
import { badgedCopy, FRONT_C, sheetArm } from './copy-check.ts';

/** clipboard-plus's mark centred on the front sheet (`minus` keeps only the bar). No longer drawn by copy-plus; kept for importers. */
export function sheetPlus(ctx: Ctx, minus = false): Element[] {
  const { p } = ctx;
  const a = sheetArm(ctx);
  const [x, y] = FRONT_C;
  const h = line(p(x - a, y), p(x + a, y), knockIf(ctx));
  return minus ? [h] : [h, line(p(x, y - a), p(x, y + a), knockIf(ctx))];
}

/**
 * Copy-plus: copy.ts's two sheets, text lines kept, with `_badge`'s corner plus (the rulebook badge, as user-plus)
 * at the front sheet's lower-right corner, the sheet cut back around it (copy-check's `badgedCopy`). Solid: the
 * front sheet filled and notched.
 */
export default defineIcon({
  id: 'copy-plus',
  tier: 'standard',
  tags: ['duplicate', 'clone', 'add', 'new', 'create', 'plus'],
  category: 'files',
  solid: true,
  parts: (ctx) => badgedCopy(ctx, cornerGlyph(ctx, 'plus')),
});
