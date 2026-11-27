import { defineIcon, line, part } from '@castalia/dsl';

/**
 * Equal (UI units, centrelines): two bars a little shorter than minus.ts's (x 6–18), at y 8.5 and 15.5:
 * 7 apart, more open than equal-not's 6, so the sign reads as two separate bars.
 */
export const EQUAL_BARS = [8.5, 15.5] as const;

/** Equal: "=", two level bars. A glyph: no solid. */
export default defineIcon({
  id: 'equal',
  tier: 'lean',
  glyph: true,
  tags: ['equals', 'same', 'math', 'result', 'calculate', 'sum'],
  category: 'dev',
  parts: ({ p }) => ({
    equal: part(EQUAL_BARS.map((y) => line(p(6, y), p(18, y)))),
  }),
});
