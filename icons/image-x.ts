import { defineIcon, modifierGlyph, part } from '@castalia/dsl';
import { badgeCentre, biteRadius, bitten } from './image.ts';

/** The x glyph's arm ends sit at ±0.75 of the badge radius on both axes, so they reach 0.75·√2 of it. */
const X_REACH = 3 * 0.75 * Math.SQRT2;

/**
 * image with the x modifier at the badge (centre 18 18), as image-plus / image-minus: the picture loses a
 * round bite sized to the x's arm ends plus the badge gap. Solid: the filled frame closes along the bite;
 * the x stays a line beside it.
 */
export default defineIcon({
  id: 'image-x',
  tier: 'standard',
  tags: ['photo', 'picture', 'remove', 'cancel', 'dismiss', 'clear'],
  category: 'media',
  solid: true,
  parts: (ctx) => ({
    ...bitten(ctx, badgeCentre(ctx), biteRadius(ctx, X_REACH)),
    x: part(modifierGlyph('x', ctx.grid)),
  }),
});
