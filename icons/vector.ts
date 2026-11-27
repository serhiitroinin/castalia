import { defineIcon, dot, elementGeometry, geometry as G, line, part, path, roundedRect, transformPath, type Element, type Vec } from '@castalia/dsl';

/** The arch (UI units, centrelines): one cubic from lower left to lower right, its apex at (12, APEX). */
const FOOT = 19.5;
const SPAN = [5.5, 18.5] as const;
const CTRL = 3;
const APEX = FOOT + 0.75 * (CTRL - FOOT);
/** The handle's knobs: either end of the tangent bar through the apex anchor. */
const KNOB = [4, 20] as const;

/**
 * Vector: the pen tool's path being edited. A smooth arch rises from lower left to lower right; at its top sits a
 * square anchor (spline's nodes: half 2, 2.5 at 16, joint reach 1.2) with its bezier handle, a level tangent bar out
 * to a round knob on each side. One curve, one anchor, one handle: the editor's picture of a vector point, not a graph
 * of nodes. No solid.
 */
export default defineIcon({
  id: 'vector',
  tier: 'standard',
  tags: ['vector', 'path', 'anchor', 'bezier', 'pen tool', 'handle'],
  category: 'design',
  parts: (ctx) => {
    const { p, s, stroke, grid } = ctx;
    const k = stroke / s(1);
    const half = k > 2 ? 2.5 : 2;
    const dr = k > 2 ? 1.75 : 1.5;
    const [l, r] = SPAN;
    const curve = path(transformPath(`M${l} ${FOOT}C${l} ${CTRL} ${r} ${CTRL} ${r} ${FOOT}`, { scale: s(1) }));
    // The curve runs into the anchor: only the stretch inside the square goes.
    const c = p(12, APEX);
    const clear = s(half);
    const out = (q: Vec): boolean => Math.abs(q[0] - c[0]) < clear && Math.abs(q[1] - c[1]) < clear;
    const arch: Element = path(G.subpathsToD(elementGeometry(curve, grid).flatMap((sp) => G.removeIntervals(sp, G.insideIntervals(sp, out)))));
    return {
      curve: part([arch]),
      handle: part([
        line(p(12 - half, APEX), p(KNOB[0] + dr, APEX)),
        line(p(12 + half, APEX), p(KNOB[1] - dr, APEX)),
        dot(p(KNOB[0], APEX), s(dr)),
        dot(p(KNOB[1], APEX), s(dr)),
      ]),
      anchor: part([roundedRect(...p(12 - half, APEX - half), s(2 * half), s(2 * half), s(1.2))]),
    };
  },
});
