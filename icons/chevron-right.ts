import { defineIcon, part, polyline } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/** Chevron: a 90° open angle, apex on the centre line. Hover nudges it forward. */
export default defineIcon({
  id: 'chevron-right',
  tier: 'lean',
  glyph: true,
  tags: ['next', 'forward', 'expand', 'more', 'caret'],
  category: 'navigation',
  parts: ({ p }) => ({
    chevron: part(polyline([p(8.25, 3.75), p(15.75, 11.25), p(8.25, 18.75)], { signature: p(15.75, 11.25) })),
  }),
  motion: { recipes: [nudge('chevron', [1, 0])] },
});
