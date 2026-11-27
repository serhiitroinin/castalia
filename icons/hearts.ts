import {
  defineIcon,
  elementGeometry,
  geometry as G,
  parsePath,
  part,
  path,
  transformPath,
  type Ctx,
  type Vec,
} from '@castalia/dsl';
import { HEART, HEART16, is16 } from './heart-plus.ts';

/** Centre of heart.ts's outline box (UI units): x 3–21, y 4.25–20.35. */
const HEART_C: Vec = [12, 12.3];

/**
 * heart.ts's outline (the 16px hinted one at 16) scaled by `k`, turned `deg` (clockwise on screen) about its box
 * centre and moved so that centre lands on `at`, in UI units.
 */
export function placedHeart(ctx: Ctx, k: number, at: Vec, deg = 0): string {
  const d = is16(ctx) ? HEART16 : HEART;
  const a = (deg * Math.PI) / 180;
  const [c, sn] = [Math.cos(a), Math.sin(a)];
  const sps = parsePath(d).map((sp) =>
    G.mapSubpath(sp, ([x, y]) => {
      const u = (x - HEART_C[0]) * k;
      const v = (y - HEART_C[1]) * k;
      return [at[0] + u * c - v * sn, at[1] + u * sn + v * c];
    }),
  );
  return transformPath(G.subpathsToD(sps), { scale: ctx.s(1) });
}

/** The front heart (lower right, whole) and the back heart (upper left, behind it): scale, box centre (UI units) and tilt. */
const FRONT = { k: 0.54, at: [16.35, 16.15] as Vec, deg: 12 };
const BACK = { k: 0.72, at: [9.9, 9.9] as Vec, deg: -8 };

/**
 * Hearts: two of heart.ts's hearts, a larger one upper left tipped back 8°, and a smaller one whole in front of it,
 * lower right, tipped 12° the other way. The back heart is cut away inside the front one and wherever it comes
 * within a stroke's gap of it (as heart-plus cuts round its badge), so both lobes and the notch still read and the
 * pair overlaps without a knot of ink. No solid.
 */
export default defineIcon({
  id: 'hearts',
  tier: 'standard',
  tags: ['love', 'valentine', 'romance', 'couple', 'affection', 'like'],
  category: 'shapes',
  parts: (ctx) => {
    const { grid, stroke } = ctx;
    const front = path(placedHeart(ctx, FRONT.k, FRONT.at, FRONT.deg));
    const back = path(placedHeart(ctx, BACK.k, BACK.at, BACK.deg));
    const [fsp] = elementGeometry(front, grid);
    const [bsp] = elementGeometry(back, grid);
    // Clearance: half a stroke each side plus a stroke of white between them.
    const R = 2 * stroke;
    const samples: Vec[] = [];
    const L = G.subpathLength(fsp!);
    const n = Math.ceil(L / 0.05);
    for (let i = 0; i <= n; i++) samples.push(G.subpathPointAt(fsp!, (i / n) * L));
    const inFront = (q: Vec): boolean => {
      // Even-odd ray test against the front heart's sampled outline.
      let c = false;
      for (let i = 0, j = samples.length - 1; i < samples.length; j = i++) {
        const [xi, yi] = samples[i]!;
        const [xj, yj] = samples[j]!;
        if (yi > q[1] !== yj > q[1] && q[0] < ((xj - xi) * (q[1] - yi)) / (yj - yi) + xi) c = !c;
      }
      return c;
    };
    const near = (q: Vec): boolean => inFront(q) || samples.some((t) => G.dist(q, t) < R);
    const pieces = G.removeIntervals(bsp!, G.insideIntervals(bsp!, near)).filter((x) => G.subpathLength(x) > stroke);
    return {
      back: part([path(G.subpathsToD(pieces))]),
      front: part([front]),
    };
  },
});
