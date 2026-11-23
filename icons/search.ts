import { defineIcon, lens } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/** Magnifier: pixel-aligned overshooting lens (rim on 3.75/17.25) + a long 45° handle whose squared end stays solid at 16px. Solid: filled lens. */
export default defineIcon({
  id: 'search',
  tier: 'lean',
  tags: ['find', 'magnifier', 'lookup', 'zoom'],
  category: 'actions',
  solid: true,
  parts: ({ p, s }) => ({
    lens: lens(p(10.5, 10.5), s(6.75), { handle: s(7.75), fill: true }),
  }),
  motion: { recipes: [nudge('lens', [-0.7, -0.7], 'hover', 'scan')] },
});
