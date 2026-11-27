import { defineIcon, line, part } from '@castalia/dsl';

/**
 * Not-equal (UI units, centrelines): minus.ts's bar (x 4.5–19.5) twice, at y 9 and 15, 6 apart so two strokes of
 * air stay between them at 16; crossed by percent's slash, steeper than 45°, from (15.75, 3.75) to (8.25, 20.25).
 */
const BARS = [9, 15] as const;
const SLASH = { top: [15.75, 3.75], bottom: [8.25, 20.25] } as const;

/** Equal-not: "≠", the equals sign crossed by a slash. A glyph: no solid. */
export default defineIcon({
  id: 'equal-not',
  tier: 'lean',
  glyph: true,
  tags: ['not equal', 'unequal', 'different', 'inequality', 'compare', 'math'],
  category: 'dev',
  parts: ({ p }) => ({
    equal: part(BARS.map((y) => line(p(4.5, y), p(19.5, y)))),
    slash: part([line(p(...SLASH.top), p(...SLASH.bottom))]),
  }),
});
