import { defineIcon, line, part } from '@castalia/dsl';

/**
 * Equal (UI units, centrelines): two bars as long as minus.ts's (x 4.5–19.5, 15), at y 8.5 and 15.5: 7 apart,
 * so the sign reads as two separate bars at 16. equal-not reuses both; circle-equal scales them into the ring.
 */
export const EQUAL_BARS = [8.5, 15.5] as const;
/** The bars' ends (minus.ts's). */
export const EQUAL_X = [4.5, 19.5] as const;
/** Bar gap over bar length (7 / 15): the ratio circle-equal keeps at its smaller size. */
export const EQUAL_RATIO = (EQUAL_BARS[1] - EQUAL_BARS[0]) / (EQUAL_X[1] - EQUAL_X[0]);

/** Equal: "=", two level bars. A glyph: no solid. */
export default defineIcon({
  id: 'equal',
  tier: 'lean',
  glyph: true,
  tags: ['equals', 'same', 'math', 'result', 'calculate', 'sum'],
  category: 'dev',
  parts: ({ p }) => ({
    equal: part(EQUAL_BARS.map((y) => line(p(EQUAL_X[0], y), p(EQUAL_X[1], y)))),
  }),
});
