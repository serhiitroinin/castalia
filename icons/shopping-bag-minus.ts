import { defineIcon } from '@castalia/dsl';
import { mailBadgeGlyph } from './mail-open.ts';
import { badgedBag } from './shopping-bag.ts';

/**
 * Shopping-bag-minus: shopping-bag's carrier at `BAG_BADGED` with mail-open's minus at the bag badge (bottom right),
 * the bag cut back around it with the badge gap (`badgedBag`). No solid.
 */
export default defineIcon({
  id: 'shopping-bag-minus',
  tier: 'standard',
  tags: ['bag', 'remove', 'shop', 'purchase', 'basket', 'less'],
  category: 'commerce',
  parts: (ctx) => badgedBag(ctx, mailBadgeGlyph(ctx, 'minus')),
});
