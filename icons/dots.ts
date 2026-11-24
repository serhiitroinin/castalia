import { defineIcon, dot, part } from '@castalia/dsl';
import { pulse } from './_motion.ts';

/**
 * More: three filled dots on the centre line, 7.5 apart (five pixels at 16px) so each gap is wider than a
 * dot and stays open on dark. Centres sit on pixel edges at 16px, so each dot fills a crisp 2×2 block.
 * Loop: they pulse in turn (typing / working).
 */
export default defineIcon({
  id: 'dots',
  tier: 'lean',
  glyph: true,
  tags: ['more', 'ellipsis', 'options', 'overflow', 'menu'],
  category: 'actions',
  parts: ({ p, s }) => ({
    a: part(dot(p(4.5, 12), s(1.875))),
    b: part(dot(p(12, 12), s(1.875))),
    c: part(dot(p(19.5, 12), s(1.875))),
  }),
  motion: { recipes: [pulse(['a', 'b', 'c'])] },
});
