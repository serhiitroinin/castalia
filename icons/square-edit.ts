import { defineIcon, part, polygon, polyline } from '@castalia/dsl';
import { wiggle } from './_motion.ts';
import { PENCIL, pencilAt } from './pencil.ts';

/** Pencil scale against `icons/pencil.ts`, and its shift along its own axis (toward the top right). */
const K = 0.72;
const SHIFT = 4.6;
const LIFT = -0.2;
/** Extra clearance so the ink gap survives pixel snapping (up to a quarter pixel per side). */
const SNAP = 0.2;

/** Box 16×16 (reach 5) whose outline stops one stroke short of the pencil at the top-right corner. */
const BOX = { l: 3.5, t: 4.5, r: 19.5, b: 20.5 };

/**
 * Box with a pencil breaking out of its top-right corner. The pencil is pencil.ts, scaled 0.72 and
 * slid toward the corner; the box outline opens around it with an ink gap of one stroke at every size.
 * Solid: the box fills, with a notch around the pencil one stroke wide; the pencil fills, its band cut
 * out from 20px.
 */
export default defineIcon({
  id: 'square-edit',
  tier: 'lean',
  tags: ['edit', 'compose', 'write', 'note', 'pencil', 'draft'],
  category: 'actions',
  solid: true,
  parts: (ctx) => {
    const { p, s, r, stroke, solid } = ctx;
    const st = stroke / s(1);
    // Pencil axis after the turn: through the turned centre of the shifted body, direction (1, -1)/√2.
    const cx = 12 + SHIFT * Math.SQRT1_2 + LIFT * Math.SQRT1_2;
    const cy = 12 - SHIFT * Math.SQRT1_2 + LIFT * Math.SQRT1_2;
    const half = K * PENCIL.half;
    // The pencil covers the band |x + y - (cx + cy)| ≤ √2·half. Each edge stops one stroke (ink) clear
    // of it: the top edge on the near side, the right edge on the far side.
    const clear = Math.SQRT2 * (half + 2 * st + SNAP);
    const top = cx + cy - clear - BOX.t;
    const right = cx + cy + clear - BOX.r;
    // Solid: the box closes around the pencil instead, through a notch one stroke clear of it that
    // runs down the near side, round the point (a V like the pencil's) and back up the far side.
    const u = (d: number, b: number) => [cx + (d + b) * Math.SQRT1_2, cy + (b - d) * Math.SQRT1_2] as const;
    const w = half + 2 * st + SNAP;
    const shoulder = K * (PENCIL.shoulder - 12) - 2 * st * Math.tan(Math.PI / 8);
    const point = K * (2.3 - 12) - 2 * st;
    const corners = [
      [...p(BOX.l, BOX.t), r.outer],
      [...p(BOX.l, BOX.b), r.outer],
      [...p(BOX.r, BOX.b), r.outer],
    ] as const;
    return {
      box: part(
        solid && st <= 2
          ? polygon(
              [
                p(top, BOX.t),
                [...p(...u(shoulder, -w)), s(1.2)],
                [...p(...u(point, 0)), s(1.5)],
                [...p(...u(shoulder, w)), s(1.2)],
                p(BOX.r, right),
                ...[...corners].reverse(),
              ],
              { fill: true },
            )
          : polyline([p(top, BOX.t), ...corners, p(BOX.r, right)]),
      ),
      pencil: part(pencilAt(ctx, K, [cx, cy], 20), { origin: p(cx, cy) }),
    };
  },
  motion: { recipes: [wiggle('pencil')] },
});
