import { defineIcon, part, polyline } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * Chevron: a 90° open angle, 6 × 12 with the apex on the 11.25 pixel row; ends and apex sit on 16px pixel
 * centres so both arms step cleanly. The mitred apex reaches 1.24 past the vertex, so the angle sits back
 * from centre rather than tipping right-heavy. Hover nudges it forward.
 */
export default defineIcon({
  id: 'chevron-right',
  tier: 'lean',
  glyph: true,
  tags: ['next', 'forward', 'expand', 'more', 'caret'],
  category: 'navigation',
  parts: ({ p }) => ({
    chevron: part(polyline([p(8.25, 5.25), p(14.25, 11.25), p(8.25, 17.25)], { signature: p(14.25, 11.25) })),
  }),
  motion: { recipes: [nudge('chevron', [1, 0])] },
});
