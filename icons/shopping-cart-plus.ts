import { defineIcon, part, type Ctx } from '@castalia/dsl';
import { cartBadgeGlyph, cartElements, CART_BADGE_C, CART_BADGED, type CartPlace } from './cart.ts';
import { cutBack } from './mail-open.ts';

/**
 * The badged cart for the shopping-cart-* family: cart's `CART_BADGED`, and at 16 half a unit further down and
 * left, where the heavy top-right badge otherwise pulls the optical centre up and right.
 */
export const shoppingCartPlace = ({ stroke, s }: Ctx): CartPlace =>
  stroke / s(1) > 2 ? { c: [CART_BADGED.c[0] - 0.5, CART_BADGED.c[1] + 0.5], f: CART_BADGED.f } : CART_BADGED;

/** cart's `badgedCart` at `shoppingCartPlace`: the trolley cut back the badge gap clear of `kind` (top right). */
export function badgedShoppingCart(ctx: Ctx, kind: 'plus' | 'minus') {
  const { grid, stroke, p } = ctx;
  const glyph = cartBadgeGlyph(ctx, kind);
  const place = shoppingCartPlace(ctx);
  return {
    cart: part(cutBack(ctx, cartElements(ctx, place), glyph, Math.max(grid.badge.gap, stroke)), { origin: p(...place.c) }),
    badge: part(glyph, { origin: p(...CART_BADGE_C) }),
  };
}

/**
 * Shopping-cart-plus: cart's trolley with mail-open's plus at `CART_BADGE_C` (top right, where goods go in), the
 * basket cut back around it with the badge gap (`badgedShoppingCart`). No solid.
 */
export default defineIcon({
  id: 'shopping-cart-plus',
  tier: 'standard',
  tags: ['cart', 'add to cart', 'trolley', 'buy', 'checkout', 'shop'],
  category: 'commerce',
  parts: (ctx) => badgedShoppingCart(ctx, 'plus'),
});
