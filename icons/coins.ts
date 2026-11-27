import { arc, defineIcon, part, type Ctx } from '@castalia/dsl';
import { coin, strokeK } from './coin.ts';

type Pt = readonly [number, number];

/**
 * Two of coin's coins (edge and rim) on the diagonal, r 5.75 (UI units, centrelines): the front one low right, its ink
 * on the live area's bottom-right corner, the back one up left. The back coin (edge and, from 20, rim) shows only the arcs that stays a stroke
 * of ink clear of the front coin's edge, so it reads as behind, not as an overlap (blend owns two crossing rings).
 */
const R = 5.75;
const FRONT: Pt = [15.5, 15.5];
const BACK: Pt = [8.5, 8.5];

/** The visible arc of a back-coin ring of radius `r`: the part farther than R + 2k from the front coin's centre. */
function backArc(ctx: Ctx, r: number) {
  const { p, s } = ctx;
  const k = strokeK(ctx);
  const [dx, dy] = [FRONT[0] - BACK[0], FRONT[1] - BACK[1]];
  const d = Math.hypot(dx, dy);
  const rx = R + 2 * k;
  const phi = (Math.acos((r * r + d * d - rx * rx) / (2 * r * d)) * 180) / Math.PI;
  const toward = (Math.atan2(dy, dx) * 180) / Math.PI;
  return arc(p(...BACK), s(r), toward + phi, toward + 360 - phi);
}

/** Coins: one coin in front of another. No solid. */
export default defineIcon({
  id: 'coins',
  tier: 'standard',
  tags: ['money', 'change', 'cash', 'savings', 'payment', 'stack'],
  category: 'finance',
  parts: (ctx) => ({
    // The back coin keeps its rim too (from 20), cut back the same way, so both read as coins.
    back: part(strokeK(ctx) > 2 ? [backArc(ctx, R)] : [backArc(ctx, R), backArc(ctx, R - 2 * strokeK(ctx))]),
    // At 16 the rim would close to a dot (r 1.5 under a 2.25 stroke): the front coin is its edge alone.
    front: part(strokeK(ctx) > 2 ? coin(ctx, FRONT, R).slice(0, 1) : coin(ctx, FRONT, R), { origin: ctx.p(...FRONT) }),
  }),
});
