import { defineIcon, part, polygon, polyline, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { cutBack, MAIL_BADGE_C } from './mail-open.ts';

/**
 * The shopping bag (UI units, centrelines): a paper carrier a little wider at the floor than at the mouth (mouth
 * corners reach 1.5, floor corners 3.5), and a round-topped rope handle threaded through the front panel below the mouth.
 */
export const BAG = {
  body: { t: 8.25, b: 21, tl: 4, tr: 20, bl: 3.25, br: 20.75, top: 1.5, floor: 3.5 },
  handle: { l: 8.75, r: 15.25, t: 3, foot: 11.75, reach: 3.5 },
} as const;

/** Where the bag goes: drawn about `c0` (the home centre), scaled by `f` and moved so `c0` lands on `c`. */
export interface BagPlace {
  readonly c: Vec;
  readonly f: number;
}
const C0: Vec = [12, 12];
export const BAG_HOME: BagPlace = { c: C0, f: 1 };
/**
 * The badged bag (shopping-bag-check/-minus/-plus): 0.92 (the handle keeps a stroke clear of the sides at 16), moved 0.75 up and left, so the badge at mail-open's
 * `MAIL_BADGE_C` (bottom right) takes the floor's right corner; `cutBack` trims the rest.
 */
export const BAG_BADGED: BagPlace = { c: [11.25, 11.25], f: 0.92 };
export { MAIL_BADGE_C as BAG_BADGE_C };

/** The bag at `place`: [handle, body (`fill` in solid)]. */
export function bagElements(ctx: Ctx, place: BagPlace = BAG_HOME, { fill = false } = {}): Element[] {
  const { s } = ctx;
  const { c, f } = place;
  const q = (x: number, y: number): Vec => ctx.p(c[0] + (x - C0[0]) * f, c[1] + (y - C0[1]) * f);
  const { body: b, handle: h } = BAG;
  return [
    polyline([q(h.l, h.foot), [...q(h.l, h.t), s(h.reach)], [...q(h.r, h.t), s(h.reach)], q(h.r, h.foot)]),
    polygon(
      [
        [...q(b.tl, b.t), s(b.top)],
        [...q(b.tr, b.t), s(b.top)],
        [...q(b.br, b.b), s(b.floor)],
        [...q(b.bl, b.b), s(b.floor)],
      ],
      fill ? { fill: true } : {},
    ),
  ];
}

/** A badged bag: the bag at `BAG_BADGED`, cut back with the badge gap around `glyph` (mail-open's corner glyph). */
export function badgedBag(ctx: Ctx, glyph: readonly Element[], { fill = false } = {}) {
  const { grid, stroke, p } = ctx;
  const gap = Math.max(grid.badge.gap, stroke);
  return {
    bag: part(cutBack(ctx, bagElements(ctx, BAG_BADGED, { fill }), glyph, gap), { origin: p(...BAG_BADGED.c) }),
    badge: part([...glyph], { origin: p(...MAIL_BADGE_C) }),
  };
}

/**
 * Shopping-bag: a paper carrier bag, splayed slightly to its floor, with a round-topped rope handle threaded through below its mouth. The
 * shapes (`bagElements`, `BAG_BADGED`, `badgedBag`) are shared with the shopping-bag-* badged family (badge bottom
 * right, as mail-open). No solid. Hover: the bag lifts.
 */
export default defineIcon({
  id: 'shopping-bag',
  tier: 'standard',
  tags: ['bag', 'purchase', 'retail', 'tote', 'shop', 'store'],
  category: 'commerce',
  parts: (ctx) => ({ bag: part(bagElements(ctx), { origin: ctx.p(12, 12) }) }),
  motion: { recipes: [nudge('bag', [0, -1], 'hover', 'lift')] },
});
