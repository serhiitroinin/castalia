import { circle, defineIcon, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { COIN_C, coinRadius, strokeK } from './coin.ts';

export { COIN_C as BALL_C, strokeK };

/** Every ball of the sports set (as baseball): one ring on the circle keyline about the centre. */
export function ballRing(ctx: Ctx, options: { fill?: boolean } = {}): Element {
  const { p, s } = ctx;
  return circle(p(...COIN_C), s(coinRadius(ctx)), options);
}

/** The ball's centreline radius (UI units). */
export const ballR = coinRadius;

/**
 * Two mirrored seams (path data, ink out): circular arcs that leave the ball's edge `halfAngle` degrees either
 * side of west (and east) and bow in toward the centre by `bow`, the pair turned `rotate` degrees about the centre.
 */
export function facingSeamsD({ s }: Ctx, R: number, halfAngle: number, bow: number, rotate = 0): string {
  const [cx, cy] = COIN_C;
  const a = (halfAngle * Math.PI) / 180;
  const h = R * Math.sin(a);
  const r = (h * h + bow * bow) / (2 * bow);
  const x = cx - R * Math.cos(a);
  const xr = 2 * cx - x;
  const d =
    `M${x} ${cy - h}A${r} ${r} 0 0 1 ${x} ${cy + h}` + `M${xr} ${cy - h}A${r} ${r} 0 0 0 ${xr} ${cy + h}`;
  return transformPath(d, { scale: s(1), rotate, about: COIN_C });
}

/**
 * Ball-tennis: the shared ball ring with the tennis ball's two seams, deep arcs that leave the edge high and low on
 * each side and bow in toward each other, the pair turned 45° so the seams run corner to corner (no stitches, which is what tells baseball apart). No solid.
 */
export default defineIcon({
  id: 'ball-tennis',
  tier: 'standard',
  tags: ['tennis', 'ball', 'sport', 'padel', 'racket', 'game'],
  category: 'sports',
  parts: (ctx) => {
    const R = ballR(ctx);
    return { ball: part([ballRing(ctx), path(facingSeamsD(ctx, R, 52, 3.25, 45))]) };
  },
});
