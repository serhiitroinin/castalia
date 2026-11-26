import { defineIcon, modifierGlyph, part } from '@castalia/dsl';
import { badgeCentre, biteRadius, bitten } from './image.ts';

/**
 * image with the plus modifier at the badge (centre 18 18, arms 3). The picture loses a round bite
 * around it (badge gap 1.5), so the frame's bottom-right corner opens. Solid: the filled frame closes
 * along the same bite; the plus stays a line beside it.
 */
export default defineIcon({
  id: 'image-plus',
  tier: 'standard',
  tags: ['add image', 'photo', 'picture', 'insert', 'upload', 'new'],
  category: 'media',
  solid: true,
  parts: (ctx) => ({
    ...bitten(ctx, badgeCentre(ctx), biteRadius(ctx)),
    plus: part(modifierGlyph('plus', ctx.grid)),
  }),
});
