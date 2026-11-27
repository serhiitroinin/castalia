import { defineIcon, dot, line, part, polyline, roundedRect } from '@castalia/dsl';
import { strokeK } from './coin.ts';

/**
 * The wallet (UI units, centrelines): a body on the square-ish keyline, 2.75 to 21.25 across and 4 to 20 down
 * (container reach 4.5), the flap's edge across it near the top (from 20), and the clasp pocket on the right wall: a
 * tab from x 15 to the wall, corners at reach 2, a stroke of ink clear of the flap and the floor at each size, with
 * the clasp's stud in it from 24 (where the pocket is tall enough to keep a stroke of air round it).
 */
const BODY = { l: 2.75, r: 21.25, t: 4, b: 20, reach: 4.5 } as const;
const POCKET_L = 15;
const SPEC = (k: number) =>
  k > 2 ? { flap: null, pt: 10, pb: 15.5 } : k > 1.6 ? { flap: 8, pt: 11.6, pb: 16.4 } : { flap: 7.75, pt: 11, pb: 17 };

/** Wallet: a billfold with its flap edge and clasp pocket. Solid: the body fills, flap, pocket and stud cut out. */
export default defineIcon({
  id: 'wallet',
  tier: 'rich',
  tags: ['purse', 'billfold', 'money', 'payment', 'balance', 'funds'],
  category: 'finance',
  solid: true,
  parts: (ctx) => {
    const { p, s, solid } = ctx;
    const { l, r, t, b, reach } = BODY;
    const { flap, pt, pb } = SPEC(strokeK(ctx));
    return {
      body: part([
        roundedRect(...p(l, t), s(r - l), s(b - t), s(reach), { fill: true }),
        ...(flap === null ? [] : [line(p(l, flap), p(r, flap), { knock: solid })]),
      ]),
      pocket: part([
        polyline([p(r, pt), [...p(POCKET_L, pt), s(2)], [...p(POCKET_L, pb), s(2)], p(r, pb)], { knock: solid }),
        dot(p(18, (pt + pb) / 2), undefined, { knock: solid, min: 24 }),
      ]),
    };
  },
});
