import { defineIcon, part, polyline } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/**
 * Chevron: a 90° open angle, 6.75 deep and 13.5 tall, centred on the canvas. The apex sits on the
 * 16px pixel corner (15, 12) so the two arms render as exact mirror images (a two-pixel tip, no droop),
 * and both ends land on pixel centres so they stay crisp. The arms' centroid sits just left of 12, which
 * the mitred apex balances. Hover nudges it forward.
 */
export default defineIcon({
  id: 'chevron-right',
  tier: 'lean',
  glyph: true,
  tags: ['next', 'forward', 'expand', 'more', 'caret'],
  category: 'navigation',
  parts: ({ p }) => ({
    chevron: part(polyline([p(8.25, 5.25), p(15, 12), p(8.25, 18.75)], { signature: p(15, 12) })),
  }),
  motion: { recipes: [nudge('chevron', [1, 0])] },
});
