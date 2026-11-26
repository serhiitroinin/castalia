import { defineIcon, part } from '@castalia/dsl';
import { arrowBetween } from './arrow-up.ts';
import { biteRadius, bitten } from './image.ts';

/** Arrow at the badge: image-down's arrow turned over (x 18, tail 21.25, tip 14.75, wings 2.25). */
const ARROW = { x: 18, tail: 21.25, tip: 14.75, wing: 2.25 } as const;

/**
 * image with a small up arrow (arrow-right's shaft and head, scaled to the badge) in a round bite at
 * the bottom right: upload the picture. image-down mirrored. No solid.
 */
export default defineIcon({
  id: 'image-up',
  tier: 'standard',
  tags: ['upload image', 'upload photo', 'picture', 'import', 'arrow', 'photo'],
  category: 'media',
  parts: (ctx) => ({
    ...bitten(ctx, ctx.p(ARROW.x, 18), biteRadius(ctx, (ARROW.tail - ARROW.tip) / 2)),
    arrow: part(arrowBetween(ctx, [ARROW.x, ARROW.tail], [ARROW.x, ARROW.tip], ARROW.wing)),
  }),
});
