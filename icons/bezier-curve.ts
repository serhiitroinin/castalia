import {
  defineIcon,
  dot,
  elementGeometry,
  geometry as G,
  line,
  part,
  path,
  roundedRect,
  transformPath,
  type Ctx,
  type Element,
  type Vec,
} from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The pen-tool curve (UI units, centrelines): one cubic S lying on its side, point-symmetric about the centre,
 * from the anchor at A (left, above centre) to the anchor at B (right, below centre). It leaves A heading down and
 * arrives at B heading down, its control points `L` along those upright tangents, so it dips under A, crosses the
 * centre and rises over B.
 */
const A: Vec = [5, 9.5];
const B: Vec = [19, 14.5];
const L = 16;
/** Where each handle's control-point dot sits: on the anchor's tangent, on the side away from the curve. */
const DOT_Y = 3.25;

/**
 * Bezier-curve: the pen tool's curve. A smooth S joins two square anchors (spline's nodes: half 2, 2.5 at 16,
 * reach 1.2). Each anchor shows the far half of its tangent handle, an upright line out to a round control-point
 * dot: up from the left anchor, down from the right one, so handle, anchor and curve run on as one smooth stroke.
 * Unlike spline (corner to corner, its handles across the curve's direction), these handles are the curve's own
 * tangents. No solid, no motion.
 */
export default defineIcon({
  id: 'bezier-curve',
  tier: 'standard',
  tags: ['curve', 'pen', 'vector', 'path', 'anchor', 'handle'],
  category: 'design',
  parts: (ctx) => {
    const { p, s, grid } = ctx;
    const k = strokeK(ctx);
    const half = k > 2 ? 2.5 : 2;
    const dr = k > 2 ? 1.5 : 1.25;
    const node = ([x, y]: Vec) => roundedRect(...p(x - half, y - half), s(2 * half), s(2 * half), s(1.2));
    const [ax, ay] = A;
    const [bx, by] = B;
    const curve = path(transformPath(`M${ax} ${ay}C${ax} ${ay + L} ${bx} ${by - L} ${bx} ${by}`, { scale: s(1) }));
    // The curve enters each anchor at its edge: drop what lies inside the squares.
    const ends = [A, B].map(([x, y]) => p(x, y));
    const inEnd = (q: Vec): boolean => ends.some(([x, y]) => Math.abs(q[0] - x) < s(half) && Math.abs(q[1] - y) < s(half));
    const trimmed: Element = path(
      G.subpathsToD(elementGeometry(curve, grid).flatMap((sp) => G.removeIntervals(sp, G.insideIntervals(sp, inEnd)))),
    );
    return {
      anchors: part([node(A), node(B)]),
      handles: part([
        line(p(ax, ay - half), p(ax, DOT_Y + dr)),
        dot(p(ax, DOT_Y), s(dr)),
        line(p(bx, by + half), p(bx, 24 - DOT_Y - dr)),
        dot(p(bx, 24 - DOT_Y), s(dr)),
      ]),
      curve: part([trimmed]),
    };
  },
});
