import { defineIcon } from '@castalia/dsl';
import { cornerGlyph } from './_badge.ts';
import { badgedCopy } from './copy-check.ts';

/**
 * Copy-minus: copy.ts's two sheets, text lines kept, with `_badge`'s corner minus (the rulebook badge, as
 * user-minus) at the front sheet's lower-right corner, the sheet cut back around it. Solid: the front sheet
 * filled and notched.
 */
export default defineIcon({
  id: 'copy-minus',
  tier: 'standard',
  tags: ['duplicate', 'clone', 'remove', 'subtract', 'minus', 'reduce'],
  category: 'files',
  solid: true,
  parts: (ctx) => badgedCopy(ctx, cornerGlyph(ctx, 'minus')),
});
