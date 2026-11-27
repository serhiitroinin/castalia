import { defineIcon, line, part } from '@castalia/dsl';
import { letterU } from './type.ts';

/**
 * Underline: type.ts's U (stems 6.5 and 17.5 from 3.5, a half round down to 15.25) over baseline's rule
 * (4.5–19.5 at 19.75), two 16px strokes below the letter. A glyph: no solid.
 */
export default defineIcon({
  id: 'underline',
  tier: 'lean',
  glyph: true,
  tags: ['underscore', 'text', 'format', 'font', 'typography', 'emphasis'],
  category: 'text-editing',
  parts: (ctx) => {
    const { p } = ctx;
    return {
      letter: part([letterU(ctx, { x: 12, t: 3.5, b: 15.25, half: 5.5 })]),
      rule: part([line(p(4.5, 19.75), p(19.5, 19.75))]),
    };
  },
});
