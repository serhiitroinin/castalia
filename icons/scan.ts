import {
  arc,
  circle,
  defineIcon,
  dot,
  elementGeometry,
  geometry as G,
  line,
  part,
  path,
  polyline,
  type Ctx,
  type Element,
  type Vec,
} from '@castalia/dsl';
import { pop } from './_motion.ts';

/** True at 16px (stroke 2.25 in 24-unit space). */
export const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/** Corner arm: from the corner along each edge (UI units). */
export const SCAN_ARM = 6.5;

/**
 * The four scan brackets (UI units): open corners of the 3–21 square, each arm `arm` long, elbow reach 4.5.
 * Everything a scan-* frames sits inside 6.5–17.5, a full 16px gap clear of the arms. At 16 the arms are a
 * unit shorter, so the gaps between brackets still read.
 */
export function scanCorners(ctx: Ctx, { arm = is16(ctx) ? SCAN_ARM - 1 : SCAN_ARM }: { arm?: number } = {}): Element[] {
  const { p, s } = ctx;
  const corner = (cx: number, cy: number, dx: number, dy: number) =>
    polyline([p(cx, cy + dy * arm), [...p(cx, cy), s(4.5)], p(cx + dx * arm, cy)]);
  return [corner(3, 3, 1, 1), corner(21, 3, -1, 1), corner(21, 21, -1, -1), corner(3, 21, 1, -1)];
}

/** The brackets as a part, popping about the centre. */
export const cornersPart = (ctx: Ctx) => part(scanCorners(ctx), { origin: ctx.p(12, 12) });

/**
 * Another icon's elements shrunk into the frame: scaled by `k` about `from` (UI units) and moved to `to`.
 * Circles, arcs and dots stay native; lines stay lines; shapes and paths come back as paths. Stroke weight is
 * the caller's, so check the inner gaps at 16.
 */
export function framed(ctx: Ctx, els: readonly Element[], k: number, from: Vec = [12, 12], to: Vec = from): Element[] {
  const { p, grid } = ctx;
  const a = p(...from);
  const b = p(...to);
  const f = (q: Vec): Vec => [b[0] + k * (q[0] - a[0]), b[1] + k * (q[1] - a[1])];
  return els.map((el): Element => {
    switch (el.kind) {
      case 'circle':
        return circle(f(el.c), el.r * k, el.options);
      case 'arc':
        return arc(f(el.c), el.r * k, el.start, el.end, el.options);
      case 'dot':
        return dot(f(el.c), el.r === undefined ? undefined : el.r * k, el.options);
      case 'line':
        return line(f(el.a), f(el.b), el.options);
      default:
        return path(G.subpathsToD(elementGeometry(el, grid).map((sp) => G.mapSubpath(sp, f))), el.options);
    }
  });
}

/**
 * Scan: four viewfinder brackets (long soft corners, arms 6.5, elbow reach 4.5) with a short scan line across the
 * middle (7–17, inside the frame), so it reads as scanning rather than maximize's bare corners. scan-bar's beam runs
 * edge to edge instead. Every scan-* fills the bare brackets (`scanCorners`). No solid: it frames a scene. Motion:
 * the brackets pop on hover.
 */
export default defineIcon({
  id: 'scan',
  tier: 'standard',
  tags: ['scanner', 'frame', 'viewfinder', 'capture', 'corners', 'focus'],
  category: 'security',
  parts: (ctx) => ({
    corners: cornersPart(ctx),
    line: part([line(ctx.p(7, 12), ctx.p(17, 12))], { origin: ctx.p(12, 12) }),
  }),
  motion: { recipes: [pop(['corners'], 'hover', 'scan')] },
});
