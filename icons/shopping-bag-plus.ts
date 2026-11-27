import { defineIcon } from '@castalia/dsl';
import { badgePart, cornerGlyph } from './_badge.ts';
import { badgedBag } from './shopping-bag.ts';

/**
 * Shopping-bag-plus: shopping-bag's carrier at `BAG_BADGED` with the shared corner plus (`_badge.ts`) (bottom right),
 * the bag cut back around it with the badge gap (`badgedBag`). No solid.
 */
export default defineIcon({
  id: 'shopping-bag-plus',
  tier: 'standard',
  tags: ['bag', 'add', 'buy', 'shop', 'purchase', 'basket'],
  category: 'commerce',
  parts: (ctx) => ({ ...badgedBag(ctx, cornerGlyph(ctx, 'plus')), badge: badgePart(ctx, 'plus') }),
});
