import { defineIcon } from '@castalia/dsl';
import { badgedShoppingCart } from './shopping-cart-plus.ts';

/**
 * Shopping-cart-minus: shopping-cart-plus with the shared corner minus for the plus (top right), the basket cut back
 * around it with the badge gap. No solid.
 */
export default defineIcon({
  id: 'shopping-cart-minus',
  tier: 'standard',
  tags: ['cart', 'remove from cart', 'trolley', 'remove', 'checkout', 'shop'],
  category: 'commerce',
  parts: (ctx) => badgedShoppingCart(ctx, 'minus'),
});
