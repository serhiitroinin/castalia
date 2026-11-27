import { defineIcon, dot, circle, part, polygon, polyline, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { cutBack, mailBadgeGlyph, MAIL_BADGE_C, shifted } from './mail-open.ts';

/**
 * The shopping cart (UI units, centrelines): a basket that is wider at the mouth than at the floor (corners reach 2),
 * a push handle that hooks off its upper left corner, and two wheels under the floor.
 */
export const CART = {
  handle: { x: 2.75, y: 3.5, bend: 4.75 },
  basket: { t: 7.25, b: 14.75, tl: 6, tr: 21.25, bl: 8, br: 19.5, reach: 2 },
  wheels: { y: 19.75, y16: 20, x: [9.5, 17.75], r: 1.5, r16: 1.75 },
} as const;

/** Where the cart goes: drawn about `c0` (the home centre), scaled by `f` and moved so `c0` lands on `c`. */
export interface CartPlace {
  readonly c: Vec;
  readonly f: number;
}
const C0: Vec = [12, 12];
export const CART_HOME: CartPlace = { c: C0, f: 1 };
/**
 * The badged cart (shopping-cart-plus/-minus): 0.85, moved down 1.25 and left a unit, so the basket's mouth
 * clears the corner badge at `CART_BADGE_C` (top right, where a cart's goods go in). `cutBack` trims the rest.
 */
export const CART_BADGED: CartPlace = { c: [11, 13.25], f: 0.85 };
/** The badge's centre for the cart family: top right, mirrored up from mail-open's bottom-right corner. */
export const CART_BADGE_C: Vec = [MAIL_BADGE_C[0], 24 - MAIL_BADGE_C[1]];

/** mail-open's corner glyph moved to `CART_BADGE_C`. */
export function cartBadgeGlyph(ctx: Ctx, kind: 'plus' | 'minus' | 'check' | 'x'): Element[] {
  return mailBadgeGlyph(shifted(ctx, 0, CART_BADGE_C[1] - MAIL_BADGE_C[1]), kind);
}

/** The cart at `place`: [handle, basket (`fill` in solid), wheel, wheel]. Wheels are dots at 16. */
export function cartElements(ctx: Ctx, place: CartPlace = CART_HOME, { fill = false } = {}): Element[] {
  const { s, stroke } = ctx;
  const small = stroke / s(1) > 2;
  const { c, f } = place;
  const q = (x: number, y: number): Vec => ctx.p(c[0] + (x - C0[0]) * f, c[1] + (y - C0[1]) * f);
  const { handle: h, basket: b, wheels: w } = CART;
  const R = s(b.reach);
  const wy = small ? w.y16 : w.y;
  return [
    polyline([q(h.x, h.y), [...q(h.bend, h.y), s(1.2)], q(b.tl, b.t)]),
    polygon(
      [
        [...q(b.tl, b.t), R],
        [...q(b.tr, b.t), R],
        [...q(b.br, b.b), R],
        [...q(b.bl, b.b), R],
      ],
      fill ? { fill: true } : {},
    ),
    ...w.x.map((x) => (small ? dot(q(x, wy), s(w.r16 * f)) : circle(q(x, wy), s(w.r * f), fill ? { fill: true } : {}))),
  ];
}

/** A badged cart: the cart at `CART_BADGED`, cut back with the badge gap around `glyph` (top right). */
export function badgedCart(ctx: Ctx, glyph: readonly Element[], { fill = false } = {}) {
  const { grid, stroke, p } = ctx;
  const gap = Math.max(grid.badge.gap, stroke);
  return {
    cart: part(cutBack(ctx, cartElements(ctx, CART_BADGED, { fill }), glyph, gap), { origin: p(...CART_BADGED.c) }),
    badge: part([...glyph], { origin: p(...CART_BADGE_C) }),
  };
}

/**
 * Cart: a shopping trolley side on. A basket flaring to its mouth, the push handle hooked off its upper left
 * corner, two wheels under it. The shapes (`cartElements`, `CART_BADGED`, `CART_BADGE_C`) are shared with the
 * shopping-cart-* badged family, which takes its badge top right. Solid: the basket filled. Hover: rolls right.
 */
export default defineIcon({
  id: 'cart',
  tier: 'standard',
  solid: true,
  tags: ['shopping cart', 'trolley', 'checkout', 'buy', 'shop', 'store'],
  category: 'commerce',
  parts: (ctx) => ({ cart: part(cartElements(ctx, CART_HOME, { fill: ctx.solid }), { origin: ctx.p(12, 12) }) }),
  motion: { recipes: [nudge('cart', [1, 0], 'hover', 'roll')] },
});
