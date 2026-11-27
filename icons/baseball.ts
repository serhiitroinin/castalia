import { circle, defineIcon, geometry as G, part, path, type Ctx } from '@castalia/dsl';
import { COIN_C, coinRadius, strokeK } from './coin.ts';

/** Each seam meets the ball 50° either side of west (or east), and bows in toward the middle by this much (UI units). */
const SEAM = { halfAngle: 50, bow: 2.75 } as const;
/** Stitches: how many cross each seam (4 at 24, 3 at 20, 2 at 16, where they need more room), and how far each reaches either side of it. */
const STITCH = { half: 1.25 } as const;
const stitchCount = (ctx: Ctx): number => (strokeK(ctx) > 2 ? 2 : strokeK(ctx) > 1.6 ? 3 : 4);

interface Seam {
  /** Centre x of the seam's circle for the left seam (the right seam mirrors it about x 12) and its radius. */
  cx: number;
  r: number;
  /** Half the angle the seam spans about its own centre. */
  span: number;
}

/** The left seam as a circular arc through the ball's edge, bowing right by `bow`. */
function seamOf(R: number): Seam {
  const a = (SEAM.halfAngle * Math.PI) / 180;
  const h = R * Math.sin(a);
  const b = SEAM.bow;
  const r = (h * h + b * b) / (2 * b);
  const apex = COIN_C[0] - R * Math.cos(a) + b;
  return { cx: apex - r, r, span: Math.asin(h / r) };
}

/** Both seams as one path (UI units in, ink out). */
function seamsD({ s }: Ctx, sm: Seam): string {
  const f = G.fmt;
  const [, cy] = COIN_C;
  const y0 = cy - sm.r * Math.sin(sm.span);
  const y1 = cy + sm.r * Math.sin(sm.span);
  const x = sm.cx + sm.r * Math.cos(sm.span);
  const xr = 2 * COIN_C[0] - x;
  return (
    `M${f(s(x))} ${f(s(y0))}A${f(s(sm.r))} ${f(s(sm.r))} 0 0 1 ${f(s(x))} ${f(s(y1))}` +
    `M${f(s(xr))} ${f(s(y0))}A${f(s(sm.r))} ${f(s(sm.r))} 0 0 0 ${f(s(xr))} ${f(s(y1))}`
  );
}

/** Short stitches square across both seams, evenly spread between the seam's ends. */
function stitchesD(ctx: Ctx, sm: Seam): string {
  const { s } = ctx;
  const n = stitchCount(ctx);
  const f = G.fmt;
  const [cx0, cy] = COIN_C;
  let d = '';
  for (let i = 0; i < n; i++) {
    const spread = n === 2 ? 0.45 : 0.72;
    const phi = -sm.span * spread + ((2 * sm.span * spread) / (n - 1)) * i;
    const [c, sn] = [Math.cos(phi), Math.sin(phi)];
    const x = sm.cx + sm.r * c;
    const y = cy + sm.r * sn;
    for (const side of [1, -1]) {
      const ax = side === 1 ? x : 2 * cx0 - x;
      const nx = side * c;
      d += `M${f(s(ax - STITCH.half * nx))} ${f(s(y - STITCH.half * sn))}L${f(s(ax + STITCH.half * nx))} ${f(s(y + STITCH.half * sn))}`;
    }
  }
  return d;
}

/**
 * Baseball: a ball on the circle keyline (as coin) with its two seams, arcs that leave the edge and bow in toward
 * each other, short stitches square across each seam (four a seam at 24, three at 20, two at 16), so it never reads as a
 * tennis ball. No solid.
 */
export default defineIcon({
  id: 'baseball',
  tier: 'rich',
  tags: ['sport', 'ball', 'game', 'softball', 'league', 'team'],
  category: 'gaming',
  parts: (ctx) => {
    const { p, s } = ctx;
    const R = coinRadius(ctx);
    const sm = seamOf(R);
    return {
      ball: part([circle(p(...COIN_C), s(R)), path(seamsD(ctx, sm)), path(stitchesD(ctx, sm))]),
    };
  },
});
