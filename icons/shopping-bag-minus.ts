import { defineIcon } from '@castalia/dsl';
import { badgePart, cornerGlyph } from './_badge.ts';
import { badgedBag } from './shopping-bag.ts';

/**
 * Shopping-bag-minus: shopping-bag's carrier at `BAG_BADGED` with the shared corner minus (`_badge.ts`) (bottom right),
 * the bag cut back around it with the badge gap (`badgedBag`). No solid.
 */
export default defineIcon({
  id: 'shopping-bag-minus',
  tier: 'standard',
  tags: ['bag', 'remove', 'shop', 'purchase', 'basket', 'less'],
  category: 'commerce',
  parts: (ctx) => ({ ...badgedBag(ctx, cornerGlyph(ctx, 'minus')), badge: badgePart(ctx, 'minus') }),
});
