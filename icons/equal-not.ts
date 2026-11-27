import { defineIcon, line, part } from '@castalia/dsl';
import { EQUAL_BARS, EQUAL_X } from './equal.ts';

/**
 * Not-equal (UI units, centrelines): equal.ts's two bars as they are (x 4.5–19.5 at y 8.5 and 15.5), crossed by
 * percent's slash, steeper than 45°, from (15.75, 3.75) to (8.25, 20.25).
 */
const SLASH = { top: [15.75, 3.75], bottom: [8.25, 20.25] } as const;

/** Equal-not: "≠", the equals sign crossed by a slash. A glyph: no solid. */
export default defineIcon({
  id: 'equal-not',
  tier: 'lean',
  glyph: true,
  tags: ['not equal', 'unequal', 'different', 'inequality', 'compare', 'math'],
  category: 'dev',
  parts: ({ p }) => ({
    equal: part(EQUAL_BARS.map((y) => line(p(EQUAL_X[0], y), p(EQUAL_X[1], y)))),
    slash: part([line(p(...SLASH.top), p(...SLASH.bottom))]),
  }),
});
