import { circle, defineIcon, part, polyline, type Vec } from '@castalia/dsl';

/**
 * The share graph (UI units, centrelines): three rings r 3, one at the left middle (5.75, 12) and two
 * stacked on the right (18.25, 5.25) and (18.25, 18.75), their ink on the live area's edges. The edges are
 * one open V: they meet on the left ring's east rim and each runs to the facing rim of a right ring, so
 * the left node sends both out from one point (one stroke, so the two never crowd into a blob at 16).
 */
export const NODES = { hub: 3.75, r: 2.75, l: [6, 12] as Vec, t: [18.5, 5] as Vec, b: [18.5, 19] as Vec } as const;

/** The point on node `n`'s rim facing `q`. */
function rim(n: Vec, q: Vec): Vec {
  const [dx, dy] = [q[0] - n[0], q[1] - n[1]];
  const len = Math.hypot(dx, dy);
  return [n[0] + (NODES.r * dx) / len, n[1] + (NODES.r * dy) / len];
}

/** Share-network: three nodes, the left one joined to the two on the right. No solid. */
export default defineIcon({
  id: 'share-network',
  tier: 'standard',
  tags: ['share', 'social', 'nodes', 'send', 'android', 'connect'],
  category: 'communication',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { r, l, t, b } = NODES;
    const v: Vec = [l[0] + NODES.hub, l[1]];
    return {
      edges: part([polyline([p(...rim(t, v)), p(...v), p(...rim(b, v))])]),
      nodes: part([circle(p(...l), s(NODES.hub)), circle(p(...t), s(r)), circle(p(...b), s(r))], { origin: p(12, 12) }),
    };
  },
});
