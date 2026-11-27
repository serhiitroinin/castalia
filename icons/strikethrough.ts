import { defineIcon, line, part } from '@castalia/dsl';
import { strokeK } from './type.ts';

/**
 * Strikethrough: type.ts's T (bar 5–19 on y 4, stem to 21.25) struck by a full-width rule at y 13.5; the stem
 * breaks two strokes either side of the rule, so the strike reads as a line through the letter rather than a
 * cross. A glyph: no solid.
 */
const T = { x: 12, t: 4, b: 21.25, half: 7, strike: 13.5 } as const;

export default defineIcon({
  id: 'strikethrough',
  tier: 'lean',
  glyph: true,
  tags: ['strike', 'cross out', 'text', 'format', 'font', 'typography'],
  category: 'text-editing',
  parts: (ctx) => {
    const { p } = ctx;
    const g = 2 * strokeK(ctx);
    return {
      letter: part([
        line(p(T.x - T.half, T.t), p(T.x + T.half, T.t)),
        line(p(T.x, T.t), p(T.x, T.strike - g)),
        line(p(T.x, T.strike + g), p(T.x, T.b)),
      ]),
      strike: part([line(p(3.5, T.strike), p(20.5, T.strike))]),
    };
  },
});
