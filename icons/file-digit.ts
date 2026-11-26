import { defineIcon, path, polyline, transformPath, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { is16, markedFile, strokeK } from './file-check.ts';

/**
 * The digits "10" on the sheet, per size (UI units, centrelines): a "1" (stem at `x1`, flag running down-left
 * to `flag`) and a "0" capsule spanning `z0`–`z1`, both from `t` to `b`. Digits a stroke apart, the pair a
 * stroke clear of the sides, floor and fold. At 16 the page leaves 9 px across: a flagged 1, a 0 with a
 * counter and clear pixels between them do not fit, so the 1 is a bare stem and the 0 a one-pixel-counter
 * oval, its top held a stroke under the fold (any higher and the snapped 0 merges with the fold and stem).
 */
const DIGITS = {
  24: { x1: 9.25, flag: [7.25, 13.25] as Vec | null, z0: 12.75, z1: 16.75, t: 11.5, b: 18.5 },
  20: { x1: 9.1, flag: [7.3, 13.2] as Vec | null, z0: 12.7, z1: 16.6, t: 11.8, b: 18.2 },
  16: { x1: 8.625, flag: null as Vec | null, z0: 12.375, z1: 16.125, t: 12, b: 17.75 },
} as const;

/**
 * A "0" from `z0` to `z1` across, `t` to `b` down: a capsule where the counter is at least a stroke wide
 * (24, 20); at 16, where the counter is a pixel, an oval of four tangent arcs (ends of radius 0.9 × the
 * half width, flat side arcs), so its sides only come that close at the waist.
 */
function zero(ctx: Ctx, z0: number, z1: number, t: number, b: number): Element {
  const w = (z1 - z0) / 2;
  const h = (b - t) / 2;
  const [cx, cy] = [(z0 + z1) / 2, (t + b) / 2];
  const n = (v: number) => Math.round(v * 1e4) / 1e4;
  let d: string;
  if (z1 - z0 - strokeK(ctx) >= strokeK(ctx)) {
    d = `M${z0} ${t + w}A${w} ${w} 0 0 1 ${z1} ${t + w}V${b - w}A${w} ${w} 0 0 1 ${z0} ${b - w}Z`;
  } else {
    const r = 0.9 * w;
    const R = (w * w + (h - r) ** 2 - r * r) / (2 * (w - r));
    // Tangent point of the top end arc (centre 0, -(h - r)) and the right side arc (centre w - R, 0).
    const [ux, uy] = [R - w, -(h - r)];
    const L = Math.hypot(ux, uy);
    const [px, py] = [w - R + (R * ux) / L, (R * uy) / L];
    const pt = (sx: number, sy: number) => `${n(cx + sx * px)} ${n(cy + sy * py)}`;
    d =
      `M${n(cx)} ${n(t)}A${n(r)} ${n(r)} 0 0 1 ${pt(1, 1)}A${n(R)} ${n(R)} 0 0 1 ${pt(1, -1)}` +
      `A${n(r)} ${n(r)} 0 0 1 ${pt(-1, -1)}A${n(R)} ${n(R)} 0 0 1 ${pt(-1, 1)}A${n(r)} ${n(r)} 0 0 1 ${n(cx)} ${n(t)}Z`;
  }
  return path(transformPath(d, { scale: ctx.s(1) }));
}

/** A "1": the stem, with its flag (from `flag` up to the stem's top) where given. */
function one({ p }: Ctx, x: number, t: number, b: number, flag: Vec | null): Element {
  return polyline(flag ? [p(...flag), p(x, t), p(x, b)] : [p(x, t), p(x, b)]);
}

/**
 * File-digit: the sheet with the digits "10" under the fold (a flagged 1 and a capsule 0) at 24 and 20; at 16
 * a bare stem and a tall narrow 0, so the 0 keeps its counter. No text lines, no solid.
 */
export default defineIcon({
  id: 'file-digit',
  tier: 'standard',
  tags: ['document', 'number', 'numeric', 'binary', 'digits', 'data'],
  category: 'files',
  parts: (ctx) => {
    const d = is16(ctx) ? DIGITS[16] : strokeK(ctx) > 1.6 ? DIGITS[20] : DIGITS[24];
    const c: Vec = [(d.x1 + d.z1) / 2, (d.t + d.b) / 2];
    return markedFile(ctx, [one(ctx, d.x1, d.t, d.b, d.flag), zero(ctx, d.z0, d.z1, d.t, d.b)], c);
  },
});
