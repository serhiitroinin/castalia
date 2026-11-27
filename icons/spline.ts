import { defineIcon, dot, line, part, path, roundedRect, transformPath } from '@castalia/dsl';
import { drawOn } from './_motion.ts';

/** The two anchor nodes (UI units, centres): lower left and upper right, as small squares. */
const A = [5.5, 18.5] as const;
const B = [18.5, 5.5] as const;
/** Half the node square's side (centreline), and how far each handle reaches to its control-point dot. */
const HALF = 2;
const HANDLE = 7;

/**
 * Spline: the vector-editor Bézier. A smooth S runs from a square anchor node at lower left to one at upper right,
 * leaving the lower node heading up and arriving at the upper one from below. Each node carries a straight handle
 * (lower node to the right, upper node to the left) ending in a control-point dot. The square nodes and dotted
 * handles are what say "bezier"; there are no end pins, so it does not read as a route. Point-symmetric about the
 * centre. No solid. Motion: nodes and handles appear, then the curve draws on.
 */
export default defineIcon({
  id: 'spline',
  tier: 'standard',
  tags: ['curve', 'bezier', 'path', 'vector', 'pen', 'handle'],
  category: 'shapes',
  parts: ({ p, s, stroke }) => {
    const [ax, ay] = A;
    const [bx, by] = B;
    const k = stroke / s(1);
    const half = k > 2 ? 2.5 : HALF;
    const dr = k > 2 ? 1.5 : 1.25;
    const node = (x: number, y: number) => roundedRect(...p(x - half, y - half), s(2 * half), s(2 * half), s(1.2));
    const curve = `M${ax} ${ay - half}C${ax} 8 ${bx} 16 ${bx} ${by + half}`;
    return {
      nodes: part([node(ax, ay), node(bx, by)]),
      handles: part([
        line(p(ax + half, ay), p(ax + HANDLE, ay)),
        dot(p(ax + HANDLE + dr, ay), s(dr)),
        line(p(bx - half, by), p(bx - HANDLE, by)),
        dot(p(bx - HANDLE - dr, by), s(dr)),
      ]),
      curve: part([path(transformPath(curve, { scale: s(1) }))]),
    };
  },
  motion: { recipes: [drawOn(['nodes', 'handles', 'curve'])] },
});
