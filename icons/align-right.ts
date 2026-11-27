import { defineIcon } from '@castalia/dsl';
import { textLines } from './align-left.ts';

/** align-left's rows with the short ones flush right. A glyph: no solid. */
export default defineIcon({
  id: 'align-right',
  tier: 'lean',
  glyph: true,
  tags: ['text', 'flush right', 'paragraph', 'format', 'alignment', 'right'],
  category: 'text-editing',
  parts: (ctx) => textLines(ctx, 'right'),
});
