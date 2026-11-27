import { defineIcon, part, path, transformPath } from '@castalia/dsl';

/**
 * The capital Ω (UI units, centrelines), on the math glyphs' 4.5–19.5: a round of radius 7 about (12, 11.5) opening
 * at the bottom, each side curling in to a short upright leg at x 9 / 15 that stands on a foot bar running outward
 * along the baseline 19.5 to x 4.5 / 19.5. One stroke; the feet's corners are soft joints (reach 1.2).
 */
const OMEGA =
  'M4.5 19.5H7.8Q9 19.5 9 18.3V18.1C6.6 16.9 5 14.4 5 11.5A7 7 0 0 1 19 11.5C19 14.4 17.4 16.9 15 18.1V18.3Q15 19.5 16.2 19.5H19.5';

/** Omega: the Greek capital Ω (ohm, resistance). A glyph: no solid. */
export default defineIcon({
  id: 'omega',
  tier: 'standard',
  glyph: true,
  tags: ['ohm', 'resistance', 'greek', 'letter', 'symbol', 'physics'],
  category: 'dev',
  parts: ({ s }) => ({ letter: part([path(transformPath(OMEGA, { scale: s(1) }))]) }),
});
