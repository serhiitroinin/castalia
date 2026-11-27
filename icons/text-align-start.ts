import { defineIcon } from '@castalia/dsl';
import { textLines } from './align-left.ts';

/** Text-align-start: align-left's rows, the short ones flush to the start edge (mirrors in RTL). A glyph: no solid. */
export default defineIcon({
  id: 'text-align-start',
  tier: 'standard',
  glyph: true,
  tags: ['align start', 'align left', 'flush left', 'paragraph', 'text', 'alignment'],
  category: 'text-editing',
  parts: (ctx) => textLines(ctx, 'left'),
});
