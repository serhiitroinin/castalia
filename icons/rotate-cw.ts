import { defineIcon, part, path, polyline, type Ctx } from '@castalia/dsl';
import { turn } from './_motion.ts';
import { OVERRUN } from './arrow-up.ts';

/**
 * The rotate arc, shared by rotate-cw, rotate-ccw and every circular arrow in the family:
 *
 * - The arc is circle-plus's ring (radius R = 10 − half a stroke, so its ink spans the 20 keyline),
 *   running clockwise from `ARC_START` (40°, about 4 o'clock) round to the tip at `TIP` (−30°,
 *   between 1 and 2 o'clock): a 290° sweep with a 70° gap at the right. A smaller gap reads as a
 *   near-copy of the common rotate glyph.
 * - Head: arrow-right's open 90° head (arrow-up.ts `arrowBetween` geometry: arms at 45° to the
 *   direction of travel, the stroke stopping `OVERRUN` short of the tip), sitting on the arc with the
 *   tip on the circle and pointing along its tangent.
 * - Wing = `HEAD_SHARE` · R ((√3 − 1)/2 · R: 3.4 at 24, 3.25 at 16), not 4.5. At −30° this is the
 *   largest head whose outer wing stays inside the circle's bounding square: it lands exactly on the
 *   top-right corner. A 4.5 head pokes out of the live area.
 *
 * Counter-clockwise arrows mirror it in x (head top left).
 */
export const ARC_START = 40;
export const TIP = -30;
export const HEAD_SHARE = (Math.sqrt(3) - 1) / 2;

/** Arc radius for a stroke `k` (UI units): circle-plus's ring. */
export const arcRadius = (k: number): number => 10 - k / 2;

/**
 * The rotate arc and head as two strokes (arc, head). `dir` 1 = clockwise (head top right),
 * -1 = counter-clockwise (mirrored, head top left). Centre (12, 12) unless `c` moves it.
 */
export function rotateArc({ p, s, stroke }: Pick<Ctx, 'p' | 's' | 'stroke'>, dir: 1 | -1, c: readonly [number, number] = [12, 12]) {
  const R = arcRadius(stroke / s(1));
  const W = HEAD_SHARE * R;
  const rad = (d: number) => (d * Math.PI) / 180;
  // Point on the circle at angle `a` (degrees, cw from east), mirrored in x for ccw.
  const at = (a: number, radius = R) => [c[0] + dir * radius * Math.cos(rad(a)), c[1] + radius * Math.sin(rad(a))] as const;
  const t = rad(TIP);
  const tip = at(TIP);
  const u = [dir * -Math.sin(t), Math.cos(t)] as const; // direction of travel at the tip (cw tangent)
  const n = [-u[1], u[0]] as const;
  const wing = (side: 1 | -1) => p(tip[0] - W * u[0] + side * W * n[0], tip[1] - W * u[1] + side * W * n[1]);
  const end = at(TIP - (OVERRUN / R) * (180 / Math.PI)); // the stroke stops OVERRUN short of the tip
  const pt = (q: readonly [number, number]) => p(q[0], q[1]).join(' ');
  const r = s(R);
  return [
    path(`M${pt(at(ARC_START))} A${r} ${r} 0 1 ${dir === 1 ? 1 : 0} ${pt(end)}`),
    polyline([wing(1), p(tip[0], tip[1]), wing(-1)]),
  ];
}

/** Clockwise open arc with an arrow head at the top right: rotate right, redo, reload. No solid. */
export default defineIcon({
  id: 'rotate-cw',
  tier: 'lean',
  glyph: true,
  tags: ['rotate', 'clockwise', 'right', 'reload', 'restart', 'spin'],
  category: 'arrows',
  parts: (ctx) => ({
    arrow: part(rotateArc(ctx, 1), { origin: ctx.p(12, 12) }),
  }),
  motion: { recipes: [turn('arrow', 360, 'hover', 'spin')] },
});
