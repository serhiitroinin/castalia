import { defineIcon, modifierGlyph, part } from '@castalia/dsl';
import { badgeCentre, biteRadius, bitten } from './image.ts';

/** image-plus with only the horizontal bar: the same bite, so the pair swaps one stroke. No solid. */
export default defineIcon({
  id: 'image-minus',
  tier: 'standard',
  tags: ['remove image', 'photo', 'picture', 'subtract', 'delete', 'minus'],
  category: 'media',
  parts: (ctx) => ({
    ...bitten(ctx, badgeCentre(ctx), biteRadius(ctx)),
    minus: part(modifierGlyph('minus', ctx.grid)),
  }),
});
