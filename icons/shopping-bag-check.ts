import { defineIcon } from '@castalia/dsl';
import { badgePart, cornerGlyph } from './_badge.ts';
import { badgedBag } from './shopping-bag.ts';

/**
 * Shopping-bag-check: shopping-bag's carrier at `BAG_BADGED` with the shared corner check (`_badge.ts`) (bottom right),
 * the bag cut back around it with the badge gap (`badgedBag`). No solid.
 */
export default defineIcon({
  id: 'shopping-bag-check',
  tier: 'standard',
  tags: ['bag', 'purchased', 'bought', 'order', 'done', 'shop'],
  category: 'commerce',
  parts: (ctx) => ({ ...badgedBag(ctx, cornerGlyph(ctx, 'check')), badge: badgePart(ctx, 'check') }),
});
