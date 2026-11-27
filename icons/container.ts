import { defineIcon, line, part, polygon, polyline } from '@castalia/dsl';

/**
 * The container (UI units, centrelines): a long, low shipping box in a shallow oblique, so its length shows
 * (seen flat, a ribbed rectangle reads as columns or a battery). Long face from 2.75, 8.25 tall and about two
 * to one; the top and the end face go back 4 right and up (4.75 at 16, for a stroke of air between parallel
 * edges) to 21.25, the whole box centred on 12. Corners take the small-joint
 * reach 1.2 so it stays boxy. Corrugation ribs run the full height of the long face, meeting its edges in
 * T-joints: three 3.6 apart from 20px, two 4.5 apart at 16 (a stroke of air between ribs at every size).
 */
const LEFT = 2.75;
const RIGHT = 21.25;
const HEIGHT = 8.25;
const J = 1.2;
const RIBS = { 16: [7.25, 11.75], 20: [6.4, 10, 13.6] } as const;

/** Container: a ribbed shipping container. Solid: the box fills; ribs and the near edges are cut out. */
export default defineIcon({
  id: 'container',
  tier: 'standard',
  tags: ['container', 'shipping', 'freight', 'cargo', 'storage', 'devops'],
  category: 'layout',
  solid: true,
  parts: ({ p, s, stroke, solid }) => {
    const small = stroke / s(1) > 2;
    const d = small ? 4.75 : 4; // depth back and up: a stroke of air between parallel edges at 16
    const D = { dx: d, dy: d };
    const [x0, x1] = [LEFT, RIGHT - d];
    const y0 = 12 - (HEIGHT + d) / 2 + d;
    const y1 = y0 + HEIGHT;
    const ribs = small ? RIBS[16] : RIBS[20];
    const v = (x: number, y: number) => [...p(x, y), s(J)] as const;
    return {
      box: part([
        polygon([v(x0, y0), v(x0 + D.dx, y0 - D.dy), v(x1 + D.dx, y0 - D.dy), v(x1 + D.dx, y1 - D.dy), v(x1, y1), v(x0, y1)], {
          fill: true,
        }),
        polyline([p(x0, y0), p(x1, y0), p(x1, y1)], { knock: true }),
        line(p(x1, y0), p(x1 + D.dx, y0 - D.dy), { knock: true }),
        // Solid: the cut ribs stop a stroke short of the bottom so the base stays whole.
        ...ribs.map((x) => line(p(x, y0), p(x, solid ? y1 - 2 * (stroke / s(1)) : y1), { knock: true })),
      ]),
    };
  },
});
