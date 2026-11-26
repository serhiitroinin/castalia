import { defineIcon } from '@castalia/dsl';
import { markedClipboard } from './clipboard-check.ts';
import { boardPlus } from './clipboard-plus.ts';

/** Clipboard-minus: the clipboard with clipboard-plus's bar alone. No solid. */
export default defineIcon({
  id: 'clipboard-minus',
  tier: 'standard',
  tags: ['remove', 'subtract', 'paste', 'report', 'clear', 'minus'],
  category: 'files',
  parts: (ctx) => markedClipboard(ctx, boardPlus(ctx, true)),
});
