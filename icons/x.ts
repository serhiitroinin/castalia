import { defineIcon, line, part } from '@castalia/dsl';
import { turn } from './_motion.ts';

/**
 * Close: two diagonals crossing on the canvas centre (a symmetric pair stays centred, rule 3). The arms end
 * on 16px pixel centres (5.25..18.75), so each diagonal runs through pixel centres and the two meet in a
 * clean 2×2 block; a 13.5 span keeps the cross clear of the frame. State: the cross turns a quarter.
 */
export default defineIcon({
  id: 'x',
  tier: 'lean',
  glyph: true,
  tags: ['close', 'cancel', 'dismiss', 'remove', 'times'],
  category: 'actions',
  parts: ({ p }) => ({
    cross: part([line(p(5.25, 5.25), p(18.75, 18.75)), line(p(18.75, 5.25), p(5.25, 18.75))], { origin: p(12, 12) }),
  }),
  motion: { recipes: [turn('cross', 90)] },
});
