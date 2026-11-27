import { defineIcon, part } from '@castalia/dsl';
import { scriptGlyph } from './type.ts';

/** Superscript: type.ts's T on the left (7.5–21) with a small 2 raised to the cap line on the right. A glyph: no solid. */
export default defineIcon({
  id: 'superscript',
  tier: 'lean',
  glyph: true,
  tags: ['super', 'exponent', 'power', 'formula', 'text', 'format'],
  category: 'text-editing',
  parts: (ctx) => {
    const { letter, mark } = scriptGlyph(ctx, 'super', 5, 21);
    return { letter: part(letter), mark: part(mark) };
  },
});
