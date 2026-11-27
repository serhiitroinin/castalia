import { defineIcon } from '@castalia/dsl';
import { textLines } from './align-left.ts';

/** Text-align-end: align-left's rows, the short ones flush to the end edge (mirrors in RTL). A glyph: no solid. */
export default defineIcon({
  id: 'text-align-end',
  tier: 'standard',
  glyph: true,
  tags: ['align end', 'align right', 'flush right', 'paragraph', 'text', 'alignment'],
  category: 'text-editing',
  parts: (ctx) => textLines(ctx, 'right'),
});
