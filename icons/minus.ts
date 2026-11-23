import { defineIcon, line, part } from '@castalia/dsl';
import { pop } from './_motion.ts';

/** Minus: the `plus` bar alone, on the same pixel row. State: a short pop. */
export default defineIcon({
  id: 'minus',
  tier: 'lean',
  glyph: true,
  tags: ['remove', 'subtract', 'decrease', 'less', 'collapse'],
  category: 'actions',
  parts: ({ p }) => ({
    bar: part(line(p(3.875, 11.25), p(20.125, 11.25)), { origin: p(12, 11.25) }),
  }),
  motion: { recipes: [pop(['bar'])] },
});
