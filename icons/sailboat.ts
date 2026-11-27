import { defineIcon, line, part, polygon, polyline, type Ctx, type Element } from '@castalia/dsl';
import { strokeK } from './home.ts';

/**
 * The hull (UI units, centrelines): a deck line from `l` to `r` at `t`, the stern and bow raking in to a keel line
 * at `b` (`rake` in at each end). Shared by ship.
 */
export function hull(ctx: Ctx, { l, r, t, b, rake }: { l: number; r: number; t: number; b: number; rake: number }, fill = false): Element {
  const { p, s } = ctx;
  return polygon(
    [
      [...p(l, t), s(1.2)],
      [...p(r, t), s(1.2)],
      [...p(r - rake * 1.4, b), s(2)],
      [...p(l + rake, b), s(2)],
    ],
    { fill },
  );
}

/**
 * Sailboat: a small hull with a mast and two sails: the tall mainsail to the right of the mast, a shorter jib to the
 * left, both on one boom line two strokes above the deck. No solid.
 */
export default defineIcon({
  id: 'sailboat',
  tier: 'rich',
  tags: ['sailing', 'yacht', 'boat', 'sail', 'regatta', 'marina'],
  category: 'transport',
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const deck = k > 2 ? 15.75 : 16;
    const keel = k > 2 ? 20.25 : 20;
    const boom = deck - 2 * k - (k > 2 ? 0 : 0.5);
    return {
      sails: part([
        polyline([p(12, 5.5), [...p(4.5, boom), s(1.2)], [...p(19.5, boom), s(1.2)], [...p(12, 2.75), s(1.2)], p(12, deck)]),
      ]),
      hull: part([hull(ctx, { l: 2.75, r: 21.25, t: deck, b: keel, rake: 3 })]),
    };
  },
});
