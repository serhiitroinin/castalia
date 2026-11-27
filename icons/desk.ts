import { defineIcon, line, part, polyline } from '@castalia/dsl';
import { is16 } from './home.ts';

/** The desk (UI units, centrelines): the top at `top` overhanging both supports, a leg at `leg`, drawers `dl`–`dr`. */
const DESK = { top: 6.25, floor: 19.75, l: 2.75, r: 21.25, leg: 4.75, dl: 13.5, dr: 19.5 } as const;

/**
 * Desk: a long top on a single leg at the left and a drawer pedestal at the right, its drawers 4.5 deep (three from
 * 20px, two at 16, so each keeps two strokes). No solid.
 */
export default defineIcon({
  id: 'desk',
  tier: 'standard',
  tags: ['writing desk', 'workspace', 'office', 'table', 'study', 'workstation'],
  category: 'home',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { top, floor, l, r, leg, dl, dr } = DESK;
    const splits = is16(ctx) ? [13] : [10.75, 15.25];
    return {
      top: part([line(p(l, top), p(r, top))]),
      leg: part([line(p(leg, top), p(leg, floor))]),
      drawers: part([
        polyline([
          [...p(dl, top), 0],
          [...p(dl, floor), s(1.5)],
          [...p(dr, floor), s(1.5)],
          [...p(dr, top), 0],
        ]),
        ...splits.map((y) => line(p(dl, y), p(dr, y))),
      ]),
    };
  },
});
