import { defineIcon, lens } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/** Magnifier: overshooting lens + 45° handle (the handle/rim junction is a gap site). Solid: filled lens. */
export default defineIcon({
  id: 'search',
  tier: 'lean',
  tags: ['find', 'magnifier', 'lookup', 'zoom'],
  category: 'actions',
  solid: true,
  parts: ({ p, s }) => ({
    lens: lens(p(10.5, 10.5), s(6.75), { handle: s(7.25), fill: true }),
  }),
  motion: { recipes: [nudge('lens', [-0.7, -0.7], 'hover', 'scan')] },
});
