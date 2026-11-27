import { circle, defineIcon, line, part, polygon, type Vec } from '@castalia/dsl';

/**
 * The grove (UI units, centrelines): a large broadleaf on the left (trees.ts's round crown on a straight trunk;
 * trees.ts exports no helper, so the shape is redrawn here) and a small fir on the right, much shorter than the
 * broadleaf, both standing on one ground line. The fir sits a full 16px gap clear of the crown.
 */
const GROUND = { y: 20.5, l: 2.75, r: 21.25 } as const;
const BROADLEAF = { c: [8, 8.5] as Vec, r: 5.25 } as const;
const FIR = { tip: [18.5, 9.25] as Vec, base: 16, l: 15.75, r: 21.25 } as const;

/**
 * Park: a big broadleaf tree and a small fir standing apart on a ground line. Not trees (a wood: two overlapping
 * trees, the fir taller, no ground): here the broadleaf dominates, the trees stand apart and the ground line makes
 * it a place. No solid.
 */
export default defineIcon({
  id: 'park',
  tier: 'standard',
  tags: ['green space', 'garden', 'tree', 'bench', 'outdoors', 'recreation'],
  category: 'maps',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { c, r } = BROADLEAF;
    const { tip, base, l: fl, r: fr } = FIR;
    return {
      broadleaf: part([circle(p(...c), s(r)), line(p(c[0], c[1] + r), p(c[0], GROUND.y))]),
      fir: part([
        polygon([
          [...p(...tip), s(1.5)],
          [...p(fr, base), s(1.5)],
          [...p(fl, base), s(1.5)],
        ]),
        line(p(tip[0], base), p(tip[0], GROUND.y)),
      ]),
      ground: part([line(p(GROUND.l, GROUND.y), p(GROUND.r, GROUND.y))]),
    };
  },
});
