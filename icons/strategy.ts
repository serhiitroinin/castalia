import {
  circle,
  defineIcon,
  geometry as G,
  parsePath,
  part,
  path,
  transformPath,
  type Ctx,
  type Vec,
} from '@castalia/dsl';
import { OVERRUN } from './arrow-up.ts';
import { strokeK } from './coin.ts';
import { head } from './git-branch.ts';

/** The players (UI units), side by side along the foot: an O on the left, an X on the right (arms `half` each way). */
const O = { c: [5.5, 17.5] as Vec, r: 2.75 } as const;
const X = { c: [18.5, 17.5] as Vec, half: 2.25 } as const;
/** Height of the curve's control points: the arc peaks about 5 (UI y). */
const ARCH = 2.5;

/**
 * The play: a curve rising straight out of the top of the O, arching over the icon and coming straight down onto
 * the X, pointing at it. Both ends keep a stroke of air from the players. Returned as its tip and path data in UI
 * units.
 */
function play(k: number): { tip: Vec; d: string } {
  const f = G.fmt;
  const clear = 2 * k;
  const start: Vec = [O.c[0], O.c[1] - O.r - clear];
  const tip: Vec = [X.c[0], X.c[1] - X.half - clear - 0.25];
  const end: Vec = [tip[0], tip[1] - OVERRUN];
  const d =
    `M${f(start[0])} ${f(start[1])}` + `C${f(start[0])} ${f(ARCH)} ${f(end[0])} ${f(ARCH)} ${f(end[0])} ${f(end[1])}`;
  return { tip, d };
}

/**
 * The curve cut into `n` equal dashes with a centreline gap of two strokes (a stroke of ink after the round caps),
 * as diamond's dashed outlines; the last dash runs into the head.
 */
function dashes(ctx: Ctx, d: string, n: number): string {
  const sp = parsePath(transformPath(d, { scale: ctx.s(1) }))[0]!;
  const L = G.subpathLength(sp);
  const gap = 2 * ctx.stroke;
  const len = (L - (n - 1) * gap) / n;
  return G.subpathsToD(Array.from({ length: n }, (_, i) => G.sliceSubpath(sp, i * (len + gap), i * (len + gap) + len)));
}

/**
 * Strategy: a playbook move, an O and an X side by side along the foot, joined by a dashed arrow that arches from
 * the O over the top and down onto the X. Four dashes from 20 up, three at 16. No solid.
 */
export default defineIcon({
  id: 'strategy',
  tier: 'standard',
  tags: ['tactics', 'plan', 'playbook', 'game plan', 'coach', 'move'],
  category: 'gaming',
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const { tip, d } = play(k);
    const [x, y] = X.c;
    const h = X.half;
    const cross = `M${s(x - h)} ${s(y - h)}L${s(x + h)} ${s(y + h)}M${s(x + h)} ${s(y - h)}L${s(x - h)} ${s(y + h)}`;
    return {
      players: part([circle(p(...O.c), s(O.r)), path(cross)]),
      play: part([path(dashes(ctx, d, k > 2 ? 3 : 4)), head(ctx, tip, [0, 1])]),
    };
  },
});
