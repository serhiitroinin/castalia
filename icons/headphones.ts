import { defineIcon, part, path, roundedRect, transformPath } from '@castalia/dsl';
import { pop } from './_motion.ts';

/** Ear cups: 5 × 8 squircles (reach 2) at the bottom corners, cup centres at x 5.5 / 18.5. */
const CUP = { w: 5, h: 8, top: 12.5, reach: 2 } as const;

/**
 * Headphones: a tall rounded headband that drops into the top centre of each cup, and two soft ear
 * cups. Solid: the cups fill; the band stays a line.
 */
export default defineIcon({
  id: 'headphones',
  tier: 'rich',
  tags: ['audio', 'music', 'listen', 'headset', 'sound', 'podcast'],
  category: 'media',
  solid: true,
  parts: ({ p, s }) => ({
    band: part([path(transformPath('M5.5 12.5V11C5.5 6.25 8.4 2.75 12 2.75S18.5 6.25 18.5 11V12.5', { scale: s(1) }))], {
      origin: p(12, 7.5),
    }),
    'left-cup': part([roundedRect(...p(3, CUP.top), s(CUP.w), s(CUP.h), s(CUP.reach), { fill: true })], {
      origin: p(5.5, 16.5),
    }),
    'right-cup': part([roundedRect(...p(16, CUP.top), s(CUP.w), s(CUP.h), s(CUP.reach), { fill: true })], {
      origin: p(18.5, 16.5),
    }),
  }),
  motion: { recipes: [pop(['left-cup', 'right-cup'], 'hover', 'beat')] },
});
