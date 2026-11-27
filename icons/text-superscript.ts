import { defineIcon } from '@castalia/dsl';
import { scriptOverText } from './text-subscript.ts';

/** Text-superscript: the superscript glyph over lines of text (text-subscript's layout). No solid. */
export default defineIcon({
  id: 'text-superscript',
  tier: 'standard',
  tags: ['superscript', 'exponent', 'power', 'text', 'format', 'typography'],
  category: 'text-editing',
  parts: (ctx) => scriptOverText(ctx, 'super'),
});
