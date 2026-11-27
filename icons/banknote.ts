import { circle, defineIcon, dot, part, roundedRect, type Ctx, type Element } from '@castalia/dsl';
import { strokeK } from './coin.ts';

/**
 * The note (UI units, centrelines): full keyline width, 2.75 to 21.25, but only 12 tall (6 to 18), a bill's long
 * proportion, so it stays apart from rectangle-circle's 4:3 frame. Corners at the nested reach 3.5.
 */
export const NOTE = { l: 2.75, r: 21.25, t: 6, b: 18, reach: 3.5 } as const;

/**
 * The medallion in the middle, as large as keeps a stroke of air to the note's long edges: a ring r 2.75 at 24 and
 * r 2.25 at 20; at 16 there is room only for a disc (ink r 2.25).
 */
function medallion(ctx: Ctx, knock: boolean): Element {
  const { p, s } = ctx;
  const k = strokeK(ctx);
  if (k > 2) return dot(p(12, 12), s(k), { knock });
  return circle(p(12, 12), s(k > 1.6 ? 2.25 : 2.75), { knock });
}

/**
 * Banknote: a long note with a round medallion in its middle and, from 24, a dot either side of it, halfway to the
 * short edges. Solid: the note fills, medallion and dots cut out.
 */
export default defineIcon({
  id: 'banknote',
  tier: 'standard',
  tags: ['money', 'cash', 'bill', 'payment', 'currency', 'salary'],
  category: 'finance',
  solid: true,
  parts: (ctx) => {
    const { p, s, solid } = ctx;
    const { l, r, t, b, reach } = NOTE;
    return {
      note: part([
        roundedRect(...p(l, t), s(r - l), s(b - t), s(reach), { fill: true }),
        medallion(ctx, solid),
        ...[6, 18].map((x) => dot(p(x, 12), undefined, { knock: solid, min: 24 })),
      ]),
    };
  },
});
