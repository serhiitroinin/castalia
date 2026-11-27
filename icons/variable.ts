import { defineIcon, line, part, path, transformPath } from '@castalia/dsl';

/**
 * "(x)" (UI units, centrelines): two parentheses, y 4–20, ends at x 7.5 / 16.5 bowing out to 5.25 / 18.75 at mid
 * height, one smooth curve each; between them a small x, 5.5 square around the centre, two crossing strokes.
 */
const PAREN = 'M7.5 4C4.5 7.75 4.5 16.25 7.5 20';
const X = { h: 2.75 } as const;

/** Variable: the "(x)" mark. A glyph: no solid. */
export default defineIcon({
  id: 'variable',
  tier: 'standard',
  glyph: true,
  tags: ['parameter', 'var', 'parentheses', 'formula', 'math', 'code'],
  category: 'dev',
  parts: ({ p, s }) => ({
    parens: part([
      path(transformPath(PAREN, { scale: s(1) })),
      path(transformPath(PAREN, { scale: s(1), rotate: 180 })),
    ]),
    x: part([line(p(12 - X.h, 12 - X.h), p(12 + X.h, 12 + X.h)), line(p(12 + X.h, 12 - X.h), p(12 - X.h, 12 + X.h))], {
      origin: p(12, 12),
    }),
  }),
});
