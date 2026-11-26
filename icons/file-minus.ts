import { defineIcon } from '@castalia/dsl';
import { markedFile } from './file-check.ts';
import { sheetPlus } from './file-plus.ts';

/**
 * File-minus: file-plus's mark with only its bar, centred under the fold. Remove document. Solid: the
 * filled sheet with the bar cut out.
 */
export default defineIcon({
  id: 'file-minus',
  tier: 'standard',
  tags: ['document', 'remove', 'delete', 'subtract', 'minus', 'discard'],
  category: 'files',
  solid: true,
  parts: (ctx) => markedFile(ctx, sheetPlus(ctx, true)),
});
