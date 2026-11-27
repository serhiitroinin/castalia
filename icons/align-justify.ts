import { defineIcon } from '@castalia/dsl';
import { textLines } from './align-left.ts';

/** align-left's four rows, all full width (one more row than menu). A glyph: no solid. */
export default defineIcon({
  id: 'align-justify',
  tier: 'lean',
  glyph: true,
  tags: ['text', 'justified', 'paragraph', 'format', 'alignment', 'block'],
  category: 'text-editing',
  parts: (ctx) => textLines(ctx, 'justify'),
});
