import { defineIcon, part, polyline } from '@castalia/dsl';
import { strokeK } from './home.ts';
import { hull } from './sailboat.ts';

/**
 * Ship: a motor ship side on: sailboat's hull (deeper), a superstructure box on the deck and a funnel on top of it.
 * No sails: apart from sailboat. No solid.
 */
export default defineIcon({
  id: 'ship',
  tier: 'rich',
  tags: ['boat', 'vessel', 'cruise', 'ferry', 'cargo', 'maritime'],
  category: 'transport',
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const deck = 13;
    const keel = 18.75;
    const house = k > 2 ? 8.5 : 8.75;
    const funnel = k > 2 ? [9, 13.5, 4] : k > 1.6 ? [9, 13, 4.25] : [9.25, 12.75, 4.5];
    return {
      house: part([
        polyline([p(5, deck), [...p(5, house), s(1.5)], [...p(16.5, house), s(1.5)], p(16.5, deck)]),
        polyline([p(funnel[0]!, house), [...p(funnel[0]!, funnel[2]!), s(1.2)], [...p(funnel[1]!, funnel[2]!), s(1.2)], p(funnel[1]!, house)]),
      ]),
      hull: part([hull(ctx, { l: 2.75, r: 21.25, t: deck, b: keel, rake: 3 })]),
    };
  },
});
