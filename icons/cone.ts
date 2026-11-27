import { defineIcon, part, path, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { ellipseArc, hwUi, SOLID_REACH } from './cube.ts';
import { ROUND, roundRadii } from './cylinder.ts';

/** How far the apex's ink sits from the canvas top: a pointed form may reach a little past the live area. */
const APEX_INK = 1.875;

/**
 * The cone: cylinder's base ellipse (same width, same base line), sides running from the apex to their tangent
 * points on it, and the base's front arc between them; the back of the base is hidden and omitted. One closed
 * outline, the apex softened by a squircle corner at the solids' reach 2.
 * Solid: the outline fills.
 */
export function coneElements(ctx: Ctx): Element[] {
  const { p } = ctx;
  const hw = hwUi(ctx);
  const { rx, ry } = roundRadii(ctx);
  const cy = ROUND.bottom - hw - ry;
  const half = Math.atan(rx / (cy - 2));
  // The tip sits 0.2·reach·2cos(half-angle) inside its vertex.
  const apex: Vec = [12, APEX_INK + hw - 0.4 * SOLID_REACH * Math.cos(half)];
  const H = cy - apex[1];
  // Tangent points from the apex: y = -ry²/H on the ellipse.
  const t = Math.asin(-ry / H);
  const tdeg = (t * 180) / Math.PI;
  const tR: Vec = [12 + rx * Math.cos(t), cy + ry * Math.sin(t)];
  const tL: Vec = [12 - rx * Math.cos(t), tR[1]];
  const unit = (a: Vec, b: Vec): Vec => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const uL = unit(apex, tL);
  const uR = unit(apex, tR);
  const at = (u: Vec, d: number) => p(apex[0] + u[0] * d, apex[1] + u[1] * d).join(' ');
  const r = SOLID_REACH;
  const d =
    `M${at(uL, r)}C${at(uL, 0.2 * r)} ${at(uR, 0.2 * r)} ${at(uR, r)}` +
    `L${p(...tR).join(' ')}${ellipseArc(ctx, 12, cy, rx, ry, tdeg, 180 - tdeg, false)}Z`;
  return [path(d, { fill: true })];
}

/** Cone: a pointed solid on a round base, the base's back edge hidden. Solid: filled. */
export default defineIcon({
  id: 'cone',
  tier: 'standard',
  tags: ['3d', 'shape', 'geometry', 'conical', 'solid', 'funnel'],
  category: 'shapes',
  solid: true,
  parts: (ctx) => ({ cone: part(coneElements(ctx)) }),
});
