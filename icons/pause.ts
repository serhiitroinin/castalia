import { defineIcon, part, roundedRect } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * Pause: two bars, 4.5 wide (three pixels at 16px) with a 7.5 counter, all edges on the 16px grid, so
 * they read as two separate bars rather than a block. Morphs with `play`.
 */
export default defineIcon({
  id: 'pause',
  tier: 'lean',
  glyph: true,
  tags: ['stop', 'hold', 'media', 'video'],
  category: 'media',
  solid: true,
  parts: ({ s, r }) => ({
    left: part(roundedRect(s(3.75), s(3.75), s(4.5), s(16.5), r.detail, { fill: true })),
    right: part(roundedRect(s(15.75), s(3.75), s(4.5), s(16.5), r.detail, { fill: true })),
  }),
  motion: { recipes: [pop(['left', 'right'], 'state', 'pop', 40)] },
});
