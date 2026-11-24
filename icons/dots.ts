import { defineIcon, dot, part } from '@castalia/dsl';
import { pulse } from './_motion.ts';

/**
 * More: three filled dots on the centre line, 6 apart so they read as one group. Centres sit on pixel
 * edges at 16px, so each dot fills a crisp 2×2 block. Loop: they pulse in turn (typing / working).
 */
export default defineIcon({
  id: 'dots',
  tier: 'lean',
  glyph: true,
  tags: ['more', 'ellipsis', 'options', 'overflow', 'menu'],
  category: 'actions',
  parts: ({ p, s }) => ({
    a: part(dot(p(6, 12), s(1.875))),
    b: part(dot(p(12, 12), s(1.875))),
    c: part(dot(p(18, 12), s(1.875))),
  }),
  motion: { recipes: [pulse(['a', 'b', 'c'])] },
});
