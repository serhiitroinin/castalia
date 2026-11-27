import { defineIcon } from '@castalia/dsl';
import { textLines } from './align-left.ts';

/** align-left's rows with the short ones centred. A glyph: no solid. */
export default defineIcon({
  id: 'align-center',
  tier: 'lean',
  glyph: true,
  tags: ['text', 'centre', 'middle', 'paragraph', 'format', 'alignment'],
  category: 'text-editing',
  parts: (ctx) => textLines(ctx, 'center'),
});
