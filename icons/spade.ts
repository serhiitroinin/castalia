import { defineIcon, geometry as G, parsePath, part, path, transformPath, type Ctx } from '@castalia/dsl';
import { HEART, HEART16, is16 } from './heart-plus.ts';

/** heart.ts's point (UI units): the spade's top. */
const HEART_POINT_Y = 20.35;
/** Scale of the upturned heart, and where its point (now the spade's tip) sits. */
const K = 0.86;
const TIP_Y = 2.3;
/** The foot: its half width and baseline (UI units, centrelines); the stem's sides flare out to it in a soft curve. */
const FOOT = { half: 3.6, y: 20.75 } as const;

/**
 * The spade's outline in UI units: heart.ts's heart (the hinted one at 16) turned upside down and scaled 0.86, so its
 * point becomes the tip and its notch the stem's root, then a flared foot hung from the notch.
 */
export function spadeD(ctx: Ctx): string {
  const [sp] = parsePath(is16(ctx) ? HEART16 : HEART);
  const top = G.mapSubpath(sp!, ([x, y]) => [12 + (x - 12) * K, TIP_Y + (HEART_POINT_Y - y) * K]);
  const notch = G.subpathStart(top);
  const f = G.fmt;
  const [nx, ny] = notch;
  const stem = FOOT.y - ny;
  // Each side leaves the notch straight down, then sweeps out to the foot's corner.
  const side = (dir: 1 | -1, back = false): string => {
    const c1 = `${f(nx + dir * 0.15)} ${f(ny + stem * 0.55)}`;
    const c2 = `${f(nx + dir * FOOT.half * 0.45)} ${f(FOOT.y - 0.1)}`;
    const end = `${f(nx + dir * FOOT.half)} ${f(FOOT.y)}`;
    return back ? `C${c2} ${c1} ${f(nx)} ${f(ny)}` : `C${c1} ${c2} ${end}`;
  };
  const heart = G.subpathToD({ ...top, closed: false });
  return `${heart}${side(1)}L${f(nx - FOOT.half)} ${f(FOOT.y)}${side(-1, true)}Z`;
}

/**
 * Spade: the card suit, built from heart.ts's own outline turned over (so it shares hearts' curves and weight), with
 * a short stem flaring into a foot at the notch. One continuous outline. No solid.
 */
export default defineIcon({
  id: 'spade',
  tier: 'standard',
  tags: ['cards', 'suit', 'poker', 'casino', 'playing card', 'gambling'],
  category: 'shapes',
  parts: (ctx) => ({ spade: part([path(transformPath(spadeD(ctx), { scale: ctx.s(1) }))]) }),
});
