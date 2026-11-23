import { defineIcon, lens } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/** Magnifier: an overshooting lens sized so the drawn rim (after ×1.04) lands exactly on the 3.75/17.25 pixel centres, so it renders round, not elliptical, at 16px; a 45° handle (7) whose squared end stays solid. Solid: filled lens. */
// R is the drawn rim radius after the ×1.04 overshoot, so the rim lands on pixel centres.
const V = { c: 10.5, R: 6.75, h: 7 } as const;

export default defineIcon({
  id: 'search',
  tier: 'lean',
  tags: ['find', 'magnifier', 'lookup', 'zoom'],
  category: 'actions',
  solid: true,
  parts: ({ p, s }) => ({
    lens: lens(p(V.c, V.c), s(V.R / 1.04), { handle: s(V.h), fill: true }),
  }),
  motion: { recipes: [nudge('lens', [-0.7, -0.7], 'hover', 'scan')] },
});
