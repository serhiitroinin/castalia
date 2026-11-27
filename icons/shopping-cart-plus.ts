import { defineIcon, part, type Ctx, type Vec } from '@castalia/dsl';
import { badgeGap, BADGE_C, cornerGlyph } from './_badge.ts';
import { cartElements, CART_BADGED, type CartPlace } from './cart.ts';
import { cutBack, shifted } from './mail-open.ts';

/**
 * The badged cart for the shopping-cart-* family: cart's `CART_BADGED`, and at 16 half a unit further down and
 * left, where the heavy top-right badge otherwise pulls the optical centre up and right.
 */
export const shoppingCartPlace = ({ stroke, s }: Ctx): CartPlace =>
  stroke / s(1) > 2 ? { c: [CART_BADGED.c[0] - 0.5, CART_BADGED.c[1] + 0.5], f: CART_BADGED.f } : CART_BADGED;

/**
 * The family's badge centre (UI units): the rulebook badge (`_badge.ts`) mirrored to the top right. The
 * bottom-right corner holds the trolley's right wheel, which the badge's clearance would eat at any cart size
 * that still reads, so the cart keeps its badge where goods go in.
 */
export const SHOPPING_CART_BADGE_C: Vec = [BADGE_C[0], 24 - BADGE_C[1]];

/** cart's trolley at `shoppingCartPlace`, cut back the badge gap clear of the shared `kind` glyph (top right). */
export function badgedShoppingCart(ctx: Ctx, kind: 'plus' | 'minus') {
  const { p } = ctx;
  const glyph = cornerGlyph(shifted(ctx, 0, SHOPPING_CART_BADGE_C[1] - BADGE_C[1]), kind);
  const place = shoppingCartPlace(ctx);
  return {
    cart: part(cutBack(ctx, cartElements(ctx, place), glyph, badgeGap(ctx)), { origin: p(...place.c) }),
    badge: part(glyph, { origin: p(...SHOPPING_CART_BADGE_C) }),
  };
}

/**
 * Shopping-cart-plus: cart's trolley with the shared corner plus mirrored to the top right (where goods go in),
 * the basket cut back around it with the badge gap (`badgedShoppingCart`). No solid.
 */
export default defineIcon({
  id: 'shopping-cart-plus',
  tier: 'standard',
  tags: ['cart', 'add to cart', 'trolley', 'buy', 'checkout', 'shop'],
  category: 'commerce',
  parts: (ctx) => badgedShoppingCart(ctx, 'plus'),
});
