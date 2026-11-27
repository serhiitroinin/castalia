import { defineIcon } from '@castalia/dsl';
import { pilcrowArrow } from './pilcrow-right.ts';

/** Pilcrow-left: the paragraph mark over an arrow pointing left, right-to-left text. A glyph: no solid. */
export default defineIcon({
  id: 'pilcrow-left',
  tier: 'lean',
  glyph: true,
  tags: ['right to left', 'rtl', 'text direction', 'paragraph', 'pilcrow', 'formatting'],
  category: 'text-editing',
  parts: (ctx) => pilcrowArrow(ctx, -1),
});
