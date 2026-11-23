import { defineIcon, line, part, polyline } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/** Arrow: shaft on the 11.25 pixel row, 90° head. Hover nudges it forward. */
export default defineIcon({
  id: 'arrow-right',
  tier: 'lean',
  glyph: true,
  tags: ['next', 'forward', 'go', 'continue', 'direction'],
  category: 'navigation',
  parts: ({ p }) => ({
    arrow: part([line(p(3.875, 11.25), p(18.75, 11.25)), polyline([p(11.25, 3.75), p(18.75, 11.25), p(11.25, 18.75)], { signature: p(18.75, 11.25) })]),
  }),
  motion: { recipes: [nudge('arrow', [1, 0])] },
});
