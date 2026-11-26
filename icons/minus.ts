import { defineIcon, line, part } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * One arm, 15 long: plus without its vertical, so the two read as a pair and morph cleanly. Same
 * length and round ends as arrow-right's shaft. A bare glyph: no solid.
 */
export default defineIcon({
  id: 'minus',
  tier: 'lean',
  glyph: true,
  tags: ['subtract', 'remove', 'reduce', 'decrease', 'dash', 'math'],
  category: 'actions',
  parts: ({ p }) => ({
    minus: part([line(p(4.5, 12), p(19.5, 12))], { origin: p(12, 12) }),
  }),
  motion: { recipes: [pop(['minus'])] },
});
