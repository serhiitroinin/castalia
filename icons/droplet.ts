import { arc, defineIcon, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { n, type P } from './cloud.ts';

/**
 * A drop (UI units): a round bulb of radius `r` at `c`, straight sides tangent to it rising to the tip at `tipY`,
 * the tip softened by a curve `soft` long on each side.
 */
export function dropD(c: P, r: number, tipY: number, soft = 1.5): string {
  const d = c[1] - tipY;
  const t = Math.asin(r / d);
  // Tangent points: on the bulb, at the angle from vertical where the side meets it.
  const L: P = [c[0] - r * Math.cos(t), c[1] - r * Math.sin(t)];
  const R: P = [c[0] + r * Math.cos(t), c[1] - r * Math.sin(t)];
  const tip: P = [c[0], tipY];
  const toward = (q: P, len: number): P => {
    const v = Math.hypot(q[0] - tip[0], q[1] - tip[1]);
    return [tip[0] + ((q[0] - tip[0]) / v) * len, tip[1] + ((q[1] - tip[1]) / v) * len];
  };
  const sl = toward(L, soft);
  const sr = toward(R, soft);
  return [
    `M${n(L[0])} ${n(L[1])}`,
    `L${n(sl[0])} ${n(sl[1])}`,
    `Q${n(tip[0])} ${n(tip[1])} ${n(sr[0])} ${n(sr[1])}`,
    `L${n(R[0])} ${n(R[1])}`,
    `A${n(r)} ${n(r)} 0 1 1 ${n(L[0])} ${n(L[1])}`,
    'Z',
  ].join('');
}

/** The drop as an element (`fill` for the solid). */
export function dropShape(ctx: Ctx, c: P, r: number, tipY: number, fill = false): Element {
  return path(transformPath(dropD(c, r, tipY), { scale: ctx.s(1) }), fill ? { fill: true } : {});
}

const BULB: P = [12, 14.75];
const R = 6;

/**
 * Droplet: a water drop, a round bulb with straight sides rising to a softened point at the top, and from 24px a
 * highlight curving round the bulb's lower left, two strokes in (the cloud's highlight rule). Solid: the drop
 * fills, the highlight cut out. Motion: the drop dips on hover.
 */
export default defineIcon({
  id: 'droplet',
  tier: 'standard',
  tags: ['water', 'drop', 'liquid', 'humidity', 'rain', 'wet'],
  category: 'weather',
  solid: true,
  parts: (ctx) => ({
    drop: part(
      [dropShape(ctx, BULB, R, 3, ctx.solid), arc(ctx.p(...BULB), ctx.s(R - 3), 105, 165, { knock: true, min: 24 })],
      { origin: ctx.p(12, 12) },
    ),
  }),
  motion: { recipes: [nudge('drop', [0, 1])] },
});
