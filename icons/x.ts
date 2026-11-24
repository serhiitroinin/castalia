import { defineIcon, line, part } from '@castalia/dsl';
import { turn } from './_motion.ts';

/**
 * Close: two diagonals on the optical square, crossing on the 11.25 pixel centre. Diagonals look smaller
 * than orthogonals, so the arms reach 3.75..18.75 (pixel-centre ends) to match the weight of `menu` and `minus`. State: the cross turns a quarter.
 */
export default defineIcon({
  id: 'x',
  tier: 'lean',
  glyph: true,
  tags: ['close', 'cancel', 'dismiss', 'remove', 'times'],
  category: 'actions',
  parts: ({ p }) => ({
    cross: part([line(p(3.75, 3.75), p(18.75, 18.75)), line(p(18.75, 3.75), p(3.75, 18.75))], { origin: p(11.25, 11.25) }),
  }),
  motion: { recipes: [turn('cross', 90)] },
});
