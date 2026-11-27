import { defineIcon, dot, part, polygon, type Ctx } from '@castalia/dsl';

/** The vertices (UI units, centrelines): an irregular convex pentagon, leaning, no two sides alike. */
const VERTS = [
  [10.5, 4.5],
  [19.5, 8.5],
  [17.5, 19.5],
  [5.5, 18.5],
  [4.5, 9],
] as const;

/**
 * Polygon: the polygon tool's shape, an irregular pentagon of straight sides with a point handle (dot) on each
 * vertex. Irregular so it reads as a drawn polygon, not the regular pentagon/hexagon or a gear; the corners keep the
 * joint reach (1.2) under the dots. Dots 1.75 across-radius at 24 and 20, 2.25 at 16. No solid.
 */
export default defineIcon({
  id: 'polygon',
  tier: 'standard',
  tags: ['shape', 'vertices', 'points', 'nodes', 'path', 'geometry'],
  category: 'design',
  parts: (ctx: Ctx) => {
    const { p, s, stroke } = ctx;
    const dr = stroke / s(1) > 2 ? 2.25 : 1.75;
    return {
      shape: part([polygon(VERTS.map(([x, y]) => [...p(x, y), s(1.2)] as [number, number, number]))], { origin: p(12, 12) }),
      points: part(VERTS.map(([x, y]) => dot(p(x, y), s(dr)))),
    };
  },
});
