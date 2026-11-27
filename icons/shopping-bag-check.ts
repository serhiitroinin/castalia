import { defineIcon } from '@castalia/dsl';
import { mailBadgeGlyph } from './mail-open.ts';
import { badgedBag } from './shopping-bag.ts';

/**
 * Shopping-bag-check: shopping-bag's carrier at `BAG_BADGED` with mail-open's check at the bag badge (bottom right),
 * the bag cut back around it with the badge gap (`badgedBag`). No solid.
 */
export default defineIcon({
  id: 'shopping-bag-check',
  tier: 'standard',
  tags: ['bag', 'purchased', 'bought', 'order', 'done', 'shop'],
  category: 'commerce',
  parts: (ctx) => badgedBag(ctx, mailBadgeGlyph(ctx, 'check')),
});
