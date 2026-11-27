import { defineIcon, geometry as G, part, path, polygon, type Vec } from '@castalia/dsl';
import { BALL_C, ballR, ballRing } from './ball-tennis.ts';

/** Centre pentagon circumradius (UI units), point up. */
const PENT = 3.25;

/**
 * Football (soccer ball): the shared ball ring with an outlined pentagon in the centre (left open to keep the ink
 * light) and a seam from each corner out toward the rim, where it forks into two short seams that run on to the rim,
 * closing five white panels round the centre one. Kept whole at 16: without the forks it reads as a wheel. No solid.
 */
export default defineIcon({
  id: 'football',
  tier: 'rich',
  tags: ['soccer', 'football', 'ball', 'sport', 'goal', 'game'],
  category: 'sports',
  parts: (ctx) => {
    const { p, s } = ctx;
    const R = ballR(ctx);
    const c = BALL_C;
    const at = (deg: number, r: number): Vec => [
      c[0] + r * Math.cos(((deg - 90) * Math.PI) / 180),
      c[1] + r * Math.sin(((deg - 90) * Math.PI) / 180),
    ];
    const f = G.fmt;
    const angles = [0, 72, 144, 216, 288];
    const corners = angles.map((d) => at(d, PENT));
    const fork = 7.25; // where each seam forks
    let spokes = '';
    let forks = '';
    for (const d of angles) {
      const a = at(d, PENT);
      const b = at(d, fork);
      spokes += `M${f(s(a[0]))} ${f(s(a[1]))}L${f(s(b[0]))} ${f(s(b[1]))}`;
      for (const side of [-1, 1]) {
        const e = at(d + side * 24, R);
        forks += `M${f(s(b[0]))} ${f(s(b[1]))}L${f(s(e[0]))} ${f(s(e[1]))}`;
      }
    }
        return {
      ball: part([
        ballRing(ctx),
        polygon(corners.map((q) => [...p(...q), ctx.r.detail] as [number, number, number])),
        path(spokes),
        path(forks),
      ]),
    };
  },
});
