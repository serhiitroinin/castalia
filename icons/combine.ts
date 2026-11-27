import { defineIcon, part, polyline, roundedRect, type Ctx } from '@castalia/dsl';

/**
 * Merge (UI units, centrelines): two small squircle blocks stacked on the left (4.5 square, reach 1.2, on the
 * live area's top and bottom), a big block on the right (7 square, reach 2, centred on y 12), and between them
 * two links that leave the small blocks, bend toward the middle (reach 2) and run together into the big
 * block's left side: two parts becoming one.
 */
const SMALL = { l: 2.75, w: 4.5 } as const;
const BIG = { r: 21.25, w: 7 } as const;
const FORK = 9.75;

function links({ p, s }: Ctx) {
  const xs = SMALL.l + SMALL.w;
  const yt = 2.75 + SMALL.w / 2;
  const yb = 21.25 - SMALL.w / 2;
  const xb = BIG.r - BIG.w;
  return [
    polyline([p(xs, yt), [...p(FORK, yt), s(2)], [...p(FORK, 12), s(2)], p(xb, 12)]),
    polyline([p(xs, yb), [...p(FORK, yb), s(2)], p(FORK, 12)]),
  ];
}

/** Combine: two blocks joined into one. No solid. */
export default defineIcon({
  id: 'combine',
  tier: 'standard',
  tags: ['merge', 'join', 'unite', 'group', 'consolidate', 'union'],
  category: 'dev',
  parts: (ctx) => {
    const { p, s } = ctx;
    const sq = (x: number, y: number, w: number, r: number) => roundedRect(...p(x, y), s(w), s(w), s(r));
    return {
      parts: part([sq(SMALL.l, 2.75, SMALL.w, 1.2), sq(SMALL.l, 21.25 - SMALL.w, SMALL.w, 1.2)]),
      links: part(links(ctx)),
      whole: part([sq(BIG.r - BIG.w, 12 - BIG.w / 2, BIG.w, 2)]),
    };
  },
});
