import { defineIcon, line, part, polygon } from '@castalia/dsl';

/**
 * The stand (centrelines): one floor 2.75–21.25 at y 19.5; second place on the left (top 10), first in
 * the middle (8.25–15.75, top 4.75), third on the right (top 13.25). Tall blocks lift the optical centre. Outer corners at reach 2, the floor's at 1.5.
 */
const FLOOR = 19.5;
const L = 2.75;
const R = 21.25;
const MID = { l: 8.25, r: 15.75, t: 4.75 } as const;
const SECOND = 10;
const THIRD = 13.25;

/**
 * Podium: three blocks joined on one floor, the middle one tallest, with dividers where they meet and a
 * "1" stem in the winner's block from 20px. No solid.
 */
export default defineIcon({
  id: 'podium',
  tier: 'standard',
  tags: ['winners', 'ranking', 'leaderboard', 'first place', 'stand', 'competition'],
  category: 'status',
  parts: ({ p, s }) => ({
    stand: part([
      polygon([
        [...p(L, FLOOR), s(1.5)],
        [...p(L, SECOND), s(2)],
        [...p(MID.l, SECOND), s(1.2)],
        [...p(MID.l, MID.t), s(2)],
        [...p(MID.r, MID.t), s(2)],
        [...p(MID.r, THIRD), s(1.2)],
        [...p(R, THIRD), s(2)],
        [...p(R, FLOOR), s(1.5)],
      ]),
      line(p(MID.l, SECOND), p(MID.l, FLOOR)),
      line(p(MID.r, THIRD), p(MID.r, FLOOR)),
    ]),
    first: part([line(p(12, 8.5), p(12, 15.5), { min: 20 })]),
  }),
});
