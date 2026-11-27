import { defineIcon, part } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { pailParts, type PailPlace } from './bucket.ts';
import { dropShape } from './droplet.ts';

/** The pail tipped onto its side, mouth to the lower right, a little smaller than the bucket. */
const TIPPED: PailPlace = { rotate: 135, about: [12, 13], f: 0.8, at: [9.5, 9.5], reach: [1.2, 2] };

/**
 * Paint-bucket: the fill tool. Bucket's pail, tipped so its mouth faces down and right, with a drop of paint
 * falling from the lip (droplet's drop shape). No solid.
 */
export default defineIcon({
  id: 'paint-bucket',
  tier: 'standard',
  tags: ['fill', 'paint', 'colour', 'color', 'bucket fill', 'flood fill'],
  category: 'tools',
  parts: (ctx) => ({
    pail: part(pailParts(ctx, TIPPED), { origin: ctx.p(10, 11) }),
    drop: part([dropShape(ctx, [19.25, 19.5], 2, 15.25)], { origin: ctx.p(19, 16) }),
  }),
  motion: { recipes: [nudge('drop', [0, 1])] },
});
