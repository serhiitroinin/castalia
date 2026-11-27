import { defineIcon } from '@castalia/dsl';
import { mailBadgeGlyph } from './mail-open.ts';
import { badgedBag } from './shopping-bag.ts';

/**
 * Shopping-bag-plus: shopping-bag's carrier at `BAG_BADGED` with mail-open's plus at the bag badge (bottom right),
 * the bag cut back around it with the badge gap (`badgedBag`). No solid.
 */
export default defineIcon({
  id: 'shopping-bag-plus',
  tier: 'standard',
  tags: ['bag', 'add', 'buy', 'shop', 'purchase', 'basket'],
  category: 'commerce',
  parts: (ctx) => badgedBag(ctx, mailBadgeGlyph(ctx, 'plus')),
});
