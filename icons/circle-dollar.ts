import { defineIcon, line, part, type Ctx } from '@castalia/dsl';
import { COIN_C, coinEdge, coinRadius, strokeK } from './coin.ts';
import { DOLLAR, dollarSign, type DollarBox } from './dollar.ts';

/**
 * The dollar sign's S scaled into the coin's edge (the coin's rim gives way to it: a rim plus an S can't keep a
 * stroke of air in 20 units): 11 tall and 8 wide at 24, 10.5 by 7.5 at 20 and 9 by 6 at 16, each the largest that
 * keeps a stroke of air inside the edge. The hooks shorten to keep a stroke of air from the spine (none at 16).
 */
function box(ctx: Ctx): DollarBox {
  const k = strokeK(ctx);
  const [h, w] = k > 2 ? [9, 6] : k > 1.6 ? [10.5, 7.5] : [11, 8];
  return { ...DOLLAR, h, w, stub: 0, hook: Math.max(0, Math.min(h / 5, h / 2 - 2.5 * k)) };
}

/**
 * Circle-dollar: the coin's edge with a dollar sign struck into it. The sign's bar runs the coin's full height, edge
 * to edge, so the coin and the sign are one mark (a sign set inside a ring is circle-letter's job). No solid.
 */
export default defineIcon({
  id: 'circle-dollar',
  tier: 'standard',
  tags: ['usd', 'money', 'coin', 'payment', 'price', 'currency'],
  category: 'finance',
  parts: (ctx) => {
    const { p } = ctx;
    const r = coinRadius(ctx);
    const [cx, cy] = COIN_C;
    const [s1] = dollarSign(ctx, box(ctx));
    return {
      coin: part([coinEdge(ctx, COIN_C, r)]),
      sign: part([s1!, line(p(cx, cy - r), p(cx, cy + r))]),
    };
  },
});
