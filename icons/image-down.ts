import { defineIcon, part } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { arrowBetween } from './arrow-up.ts';
import { biteRadius, bitten } from './image.ts';

/** Arrow at the badge: x 18, tail 14.75, tip 21.25, head wings 2.25 (half of arrow-right's). */
const ARROW = { x: 18, tail: 14.75, tip: 21.25, wing: 2.25 } as const;

/**
 * image with a small down arrow (arrow-right's shaft and head, scaled to the badge) in a round bite at
 * the bottom right: save or download the picture. No solid.
 */
export default defineIcon({
  id: 'image-down',
  tier: 'standard',
  tags: ['download image', 'save photo', 'picture', 'export', 'arrow', 'photo'],
  category: 'media',
  parts: (ctx) => ({
    ...bitten(ctx, ctx.p(ARROW.x, 18), biteRadius(ctx, (ARROW.tip - ARROW.tail) / 2)),
    arrow: part(arrowBetween(ctx, [ARROW.x, ARROW.tail], [ARROW.x, ARROW.tip], ARROW.wing)),
  }),
  motion: { recipes: [nudge('arrow', [0, 1])] },
});
