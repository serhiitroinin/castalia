import { defineIcon, elementGeometry, geometry as G, line, part, path, polyline, roundedRect, type Ctx, type Element, type GridTokens } from '@castalia/dsl';
import { LIST } from './list.ts';

/** Several strokes shipped as one path (the lean budget counts elements; joined strokes never count as a merge). */
const one = (grid: GridTokens, els: readonly Element[]) => path(G.subpathsToD(els.flatMap((el) => elementGeometry(el, grid))));

/**
 * The tree (UI units, centrelines), on the list family's rows (y 5, 12, 19): a root node, a small square at x 4,
 * and two child nodes indented to x 10.5. The spine drops straight from the bottom of the root node, branches into the
 * middle child at a T and turns into the last child at a reach-2 elbow, both meeting the child square's left side,
 * like a file tree. Each node carries an item line to the list's right edge (x 20.75), two strokes clear of its square.
 */
const TREE = { root: 4, kid: 10.5, elbow: 2 } as const;

/**
 * Node half-size: 1.5 at 24 and Display, a 3 square with a stroke of counter. At 20 and 16 the counter can't hold
 * a stroke, so the square shrinks until its corner reaches meet (1.3, 1.2) and it inks as a solid rounded node.
 */
const half = ({ stroke, s }: Ctx) => {
  const k = stroke / s(1);
  return k > 2 ? 1.2 : k > 1.6 ? 1.3 : 1.5;
};

/** List-tree: a file-tree hierarchy of node squares on a branching spine, each with an item line. A glyph: no solid. */
export default defineIcon({
  id: 'list-tree',
  tier: 'lean',
  glyph: true,
  tags: ['tree view', 'hierarchy', 'nested list', 'outline', 'structure', 'indent'],
  category: 'text-editing',
  parts: (ctx) => {
    const { p, s, grid, stroke, r } = ctx;
    const { root, kid, elbow } = TREE;
    const [y0, y1, y2] = LIST.ys;
    const m = half(ctx);
    const air = (2 * stroke) / s(1);
    const node = (x: number, y: number) => roundedRect(...p(x - m, y - m), s(2 * m), s(2 * m), r.detail);
    const lineFrom = (x: number) => x + m + air;
    return {
      tree: part([
        one(grid, [
          node(root, y0),
          polyline([p(root, y0 + m), [...p(root, y2), s(elbow)], p(kid - m, y2)]),
          line(p(root, y1), p(kid - m, y1)),
          node(kid, y1),
          node(kid, y2),
        ]),
      ]),
      items: part([
        one(grid, [
          line(p(lineFrom(root), y0), p(LIST.x1, y0)),
          ...[y1, y2].map((y) => line(p(lineFrom(kid), y), p(LIST.x1, y))),
        ]),
      ]),
    };
  },
});
