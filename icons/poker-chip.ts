import { circle, defineIcon, geometry as G, part, path, type Ctx } from '@castalia/dsl';
import { COIN_C, coinRadius, strokeK } from './coin.ts';

/** The chip's inner ring (UI units, centreline): smaller at 16 so the spokes between the rings keep their length. */
const innerR = (k: number): number => (k > 2 ? 4.75 : 5.25);

/**
 * The edge spots: spokes running from the inner ring out to the edge, 8 at 20 and up (every 45°), 6 at 16 (every
 * 60°, with air between them; four would read as lifebuoy). One path.
 */
function spokes(ctx: Ctx, R: number, r: number): string {
  const n = strokeK(ctx) > 2 ? 6 : 8;
  const f = G.fmt;
  const [cx, cy] = COIN_C;
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = ((360 / n) * i * Math.PI) / 180;
    const [c, sn] = [Math.cos(a), Math.sin(a)];
    d += `M${f(ctx.s(cx + r * c))} ${f(ctx.s(cy + r * sn))}L${f(ctx.s(cx + R * c))} ${f(ctx.s(cy + R * sn))}`;
  }
  return d;
}

/**
 * Poker chip: a round chip on the circle keyline (as coin), an inner ring, and the edge spots as spokes bridging
 * ring to edge. The spokes set it apart from coin (plain rim) and target (rings round a bullseye). No solid.
 */
export default defineIcon({
  id: 'poker-chip',
  tier: 'standard',
  tags: ['casino', 'poker', 'bet', 'gambling', 'token', 'chip'],
  category: 'gaming',
  parts: (ctx) => {
    const { p, s } = ctx;
    const R = coinRadius(ctx);
    const r = innerR(strokeK(ctx));
    const c = p(...COIN_C);
    return { chip: part([circle(c, s(R)), circle(c, s(r)), path(spokes(ctx, R, r))]) };
  },
});
