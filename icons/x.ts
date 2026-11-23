import { defineIcon, line, part } from '@castalia/dsl';
import { turn } from './_motion.ts';

/** Close: two diagonals on the optical square. State: the cross turns a quarter (pairs with `menu`). */
export default defineIcon({
  id: 'x',
  tier: 'lean',
  glyph: true,
  tags: ['close', 'cancel', 'dismiss', 'remove', 'times'],
  category: 'actions',
  parts: ({ p }) => ({
    cross: part([line(p(5.25, 5.25), p(18.75, 18.75)), line(p(18.5, 5.5), p(5.25, 18.75))], { origin: p(12, 12) }),
  }),
  motion: { recipes: [turn('cross', 90)] },
});
