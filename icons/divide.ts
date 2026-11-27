import { defineIcon, dot, line, part } from '@castalia/dsl';

/**
 * Divide: "÷", minus.ts's bar (x 4.5–19.5 at y 12) with a round dot centred 5.5 above and below it, the dots a
 * little wider than the stroke so they hold their weight next to the bar. A glyph: no solid.
 */
export default defineIcon({
  id: 'divide',
  tier: 'lean',
  glyph: true,
  tags: ['division', 'divided by', 'math', 'quotient', 'calculate', 'obelus'],
  category: 'dev',
  parts: ({ p, s, stroke }) => {
    const r = Math.max(stroke * 0.7, s(1.1));
    return {
      bar: part([line(p(4.5, 12), p(19.5, 12))]),
      dots: part([dot(p(12, 6.5), r), dot(p(12, 17.5), r)], { origin: p(12, 12) }),
    };
  },
});
