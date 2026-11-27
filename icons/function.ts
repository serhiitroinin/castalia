import { defineIcon, line, part, path, transformPath } from '@castalia/dsl';

/**
 * The italic ƒ (UI units, centrelines): a stem leaning right, from (10.75, 6) down to (7.25, 18), hooked at
 * both ends, the top hook running right to (14.5, 5), the bottom hook left to (3.5, 18.75), each a smooth
 * curve, so the stem's ends stay round; a crossbar at y 10.25.
 */
const F_D = 'M14.5 5C13.9 3.2 11.4 3.1 10.75 5.6L7.25 18.4C6.6 20.9 4.1 20.8 3.5 18.75';
const BAR = { y: 10.25, l: 6.25, r: 12 } as const;

/** The x at x-height (UI units): two strokes crossing in a 6 × 7 box, its top a stroke below the crossbar's end. */
const X = { l: 14.25, r: 20.25, t: 12.25, b: 19.25 } as const;

/**
 * Function: "fx", an italic ƒ with an x, the formula mark of spreadsheets and calculators. Chosen over ƒ alone,
 * which at 16 is three thin strokes that read as the letter f (fonts, text). Drawn as strokes. A glyph: no solid.
 */
export default defineIcon({
  id: 'function',
  tier: 'standard',
  glyph: true,
  tags: ['fx', 'formula', 'math', 'equation', 'calculate', 'expression'],
  category: 'dev',
  parts: ({ p, s }) => ({
    f: part([path(transformPath(F_D, { scale: s(1) })), line(p(BAR.l, BAR.y), p(BAR.r, BAR.y))]),
    x: part([line(p(X.l, X.t), p(X.r, X.b)), line(p(X.r, X.t), p(X.l, X.b))]),
  }),
});
