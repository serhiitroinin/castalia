import { defineIcon, part, polyline } from '@castalia/dsl';

/**
 * Sigma: a capital Σ as one stroke (UI units, centrelines): top and bottom bars 6.75–18 on letter-b's cap
 * height (4–20), joined by two diagonals meeting at (12.75, 12). Joint reach 1.2 at the outer corners and 2 at
 * the middle point, so it is soft like the set's A. Half a unit right of centre: the open right side is light.
 * A glyph: no solid.
 */
export default defineIcon({
  id: 'sigma',
  tier: 'lean',
  glyph: true,
  tags: ['sum', 'summation', 'total', 'math', 'formula', 'greek'],
  category: 'text-editing',
  parts: ({ p, s }) => ({
    letter: part([
      polyline([p(18, 4), [...p(6.75, 4), s(1.2)], [...p(12.75, 12), s(2)], [...p(6.75, 20), s(1.2)], p(18, 20)]),
    ]),
  }),
});
