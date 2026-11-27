import { defineIcon, part, path, transformPath, type Ctx } from '@castalia/dsl';
import { wiggle } from './_motion.ts';

/**
 * The flame (UI units): a round belly low in the canvas rising to a tip that leans right, with a second, lower
 * lick on the left shoulder; the dip between them curls back in towards the centre.
 */
const FLAME =
  'M12.75 2.75C13 6.25 18.75 8.75 18.75 14.5C18.75 18.25 15.75 21.25 12 21.25C8.25 21.25 5.25 18.25 5.25 14.5C5.25 11.75 6.25 9.75 8 8.25C8.25 9.75 9 10.75 10 11.25C9.75 7.75 10.75 4.75 12.75 2.75Z';
/** The inner tongue: a small flame on the floor of the belly, its tip curling up to the right like the outer tip. */
const TONGUE = 'M13 11.5C14.25 13 14.75 14.5 14.75 15.75C14.75 17.25 13.5 18.25 12 18.25C10.5 18.25 9.25 17.25 9.25 15.75C9.25 14 10.5 12.75 13 11.5Z';
/** 16px: the tongue shorter and narrower, so it stays a full stroke clear of the belly. */
const TONGUE16 = 'M12.75 12C13.75 13.25 14.25 14.25 14.25 15.25C14.25 16.25 13.25 16.75 12 16.75C10.75 16.75 9.75 16.25 9.75 15.25C9.75 14 10.75 13 12.75 12Z';

/**
 * Flame: a fire, point up, the tip leaning right and a lower lick on the left (not droplet's symmetric
 * drop), with an inner tongue on the belly's floor. Solid: the flame fills, the tongue cut out. Motion: the
 * tongue flickers on hover, rocking about its base.
 */
export default defineIcon({
  id: 'flame',
  tier: 'standard',
  tags: ['fire', 'hot', 'burn', 'heat', 'trending', 'popular'],
  category: 'nature',
  solid: true,
  parts: (ctx: Ctx) => {
    const { p, s, stroke } = ctx;
    const T = (d: string): string => transformPath(d, { scale: s(1) });
    const small = stroke / s(1) > 2;
    return {
      flame: part([path(T(FLAME), { fill: true })], { origin: p(12, 21.25) }),
      tongue: part([path(T(small ? TONGUE16 : TONGUE), { knock: true })], { origin: p(12, small ? 16.75 : 18.25) }),
    };
  },
  motion: { recipes: [wiggle('tongue', 'hover', 'flicker')] },
});
