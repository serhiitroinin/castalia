import { defineIcon, dot, part } from '@castalia/dsl';
import { pulse } from './_motion.ts';

/** More: three filled dots on the centre line. Loop: they pulse in turn (typing / working). */
export default defineIcon({
  id: 'dots',
  tier: 'lean',
  glyph: true,
  tags: ['more', 'ellipsis', 'options', 'overflow', 'menu'],
  category: 'actions',
  parts: ({ p, s }) => ({
    a: part(dot(p(4.5, 12), s(1.75))),
    b: part(dot(p(12, 12), s(1.75))),
    c: part(dot(p(19.5, 12), s(1.75))),
  }),
  motion: { recipes: [pulse(['a', 'b', 'c'])] },
});
