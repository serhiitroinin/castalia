import { arc, circle, defineIcon, part, roundedRect } from '@castalia/dsl';

/**
 * A square and a circle overlapping (UI units, centrelines). The square sits bottom-left, 3–15 × 9–21 with the
 * inner reach 3.5; the circle sits top-right, centre (14.5, 9.5), r 6.5, so the pair spans the live area
 * corner to corner and the overlap is a generous lens, not a nick. Both outlines are drawn whole.
 * Solid: both filled, and the circle's rim inside the square is cut out so the disc reads in front.
 */
const SQ = { l: 3, t: 9, side: 12, reach: 3.5 } as const;
const C = { x: 14.5, y: 9.5, r: 6.5 } as const;

export default defineIcon({
  id: 'circle-square',
  tier: 'lean',
  tags: ['shapes', 'circle', 'square', 'overlap', 'geometry', 'composition'],
  category: 'shapes',
  solid: true,
  parts: ({ p, s, solid }) => ({
    square: part([roundedRect(...p(SQ.l, SQ.t), s(SQ.side), s(SQ.side), s(SQ.reach), { fill: true })]),
    circle: part([
      circle(p(C.x, C.y), s(C.r), { fill: true }),
      // The circle's lower-left rim where it crosses the square (about 6 to 9 o'clock), cut out of the fill and run
      // a few degrees past both crossings so the cut opens through the square's edge.
      ...(solid ? [arc(p(C.x, C.y), s(C.r), 84, 186, { knock: true })] : []),
    ]),
  }),
});
