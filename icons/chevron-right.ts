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
    chevron: part(polyline([p(9, 4.5), p(15.75, 11.25), p(9, 18)], { signature: p(15.75, 11.25) })),
  }),
  motion: { recipes: [nudge('chevron', [1, 0])] },
});
