import { defineIcon, geometry as G, part, path, type Ctx, type Vec } from '@castalia/dsl';
import { wiggle } from './_motion.ts';
import { frameRect, ridge, sun, trim } from './image.ts';
import { PENCIL } from './pencil.ts';

/**
 * The pencil of `icons/pencil.ts` (drawn pointing left about 12 12, turned -45°) at K, square-edit's
 * width (any narrower and its two sides close up at 16px), but shortened to a stub so it covers only
 * the corner. Local 12 12 lands on C, which puts the pencil's middle at 17.5 17.5.
 */
const K = 0.76;
const C: Vec = [19.1, 15.9];
/**
 * pencil.ts's pencil (`PENCIL`) in its own upright frame, shortened to a stub: same shoulders, width, point and
 * shoulder band, the round end brought in from 18.04 to 12.5. `point` is where the axis guard starts (at the tip).
 */
const BODY = { shoulder: PENCIL.shoulder, cap: 12.5, end: 12.5 + PENCIL.half, point: 2.2, half: PENCIL.half, band: PENCIL.bands[0] };

/** Pencil-local (pointing left, about 12 12) to grid UI units. */
const place = (u: number, v: number): Vec => {
  const [x, y] = [K * (u - 12), K * (v - 12)];
  const c = Math.SQRT1_2;
  return [C[0] + x * c + y * c, C[1] - x * c + y * c];
};

/** Distance from `q` to the pencil's axis segment (grid units). */
function axisDist({ p }: Ctx, q: Vec): number {
  const a = p(...place(BODY.point, 12));
  const b = p(...place(BODY.end, 12));
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(q[0] - a[0] - t * dx, q[1] - a[1] - t * dy);
}

/**
 * Picture being edited: the image frame, ridge and sun, with a small pencil (pencil.ts at 0.76, shortened to a stub) laid
 * across the bottom-right corner. Frame and ridge stop one ink gap clear of the pencil. The pencil's
 * band ships from 20px.
 */
export default defineIcon({
  id: 'image-edit',
  tier: 'standard',
  tags: ['edit photo', 'picture', 'pencil', 'retouch', 'modify', 'adjust'],
  category: 'media',
  parts: (ctx: Ctx) => {
    const { p, s, stroke } = ctx;
    const clear = K * BODY.half * s(1) + 2 * stroke + s(0.5);
    const near = (q: Vec): boolean => axisDist(ctx, q) < clear;
    const f = G.fmt;
    const P = (u: number, v: number): string => p(...place(u, v)).map(f).join(' ');
    const { shoulder, cap, half, band } = BODY;
    const R = f(s(K * half));
    const r = f(s(K * PENCIL.tipR));
    const body =
      `M${P(shoulder, 12 - half)}L${P(cap, 12 - half)}A${R} ${R} 0 0 1 ${P(cap, 12 + half)}` +
      `L${P(shoulder, 12 + half)}L${P(PENCIL.tip, 12 + PENCIL.tipHalf)}A${r} ${r} 0 0 1 ${P(PENCIL.tip, 12 - PENCIL.tipHalf)}Z`;
    return {
      frame: part(trim(ctx, frameRect(ctx, false), near)),
      ridge: part(ridge(ctx).flatMap((el) => trim(ctx, el, near))),
      sun: part([sun(ctx)]),
      pencil: part(
        [
          path(body),
          path(`M${P(band, 12 - half)}L${P(band, 12 + half)}`),
        ],
        { origin: p(...C) },
      ),
    };
  },
  motion: { recipes: [wiggle('pencil')] },
});
