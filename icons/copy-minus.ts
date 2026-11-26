import { defineIcon } from '@castalia/dsl';
import { copyParts } from './copy-check.ts';
import { sheetPlus } from './copy-plus.ts';

/** Copy-minus: copy.ts's two sheets with copy-plus's bar alone on the front sheet. No solid. */
export default defineIcon({
  id: 'copy-minus',
  tier: 'standard',
  tags: ['duplicate', 'clone', 'remove', 'subtract', 'minus', 'reduce'],
  category: 'files',
  parts: (ctx) => copyParts(ctx, sheetPlus(ctx, true)),
});
