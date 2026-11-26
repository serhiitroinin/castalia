import { defineIcon, line, part } from '@castalia/dsl';
import { turn } from './_motion.ts';

/** Half an arm's diagonal run: plus's 7.5 half-arm turned 45°. */
const D = 7.5 / Math.SQRT2;

/**
 * Plus turned 45°: the same two 15-long arms with round ends, so close, x badges and circle-x share
 * plus's proportions. A bare glyph: no solid. Motion: a quarter turn, which lands on the same mark.
 */
export default defineIcon({
  id: 'x',
  tier: 'lean',
  glyph: true,
  tags: ['close', 'dismiss', 'cancel', 'clear', 'remove', 'multiply'],
  category: 'actions',
  parts: ({ p }) => ({
    x: part([line(p(12 - D, 12 - D), p(12 + D, 12 + D)), line(p(12 + D, 12 - D), p(12 - D, 12 + D))], {
      origin: p(12, 12),
    }),
  }),
  motion: { recipes: [turn('x', 90, 'hover', 'spin')] },
});
