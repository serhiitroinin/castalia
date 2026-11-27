import { defineIcon, line, part, polygon, polyline } from '@castalia/dsl';

/**
 * The lectern from the side (UI units, centrelines): a wedge desk whose reading top slopes up from
 * (2.75, 8.5) to (21.25, 3.5) over a flat underside at y 10.5 (corners reach 1.5, 1.2 at the thin low
 * end); a tapering post from the desk to the floor, 5 wide under the desk and 7 at the foot; a floor
 * line 14 long at y 21.
 */
const DESK = { l: 2.75, r: 21.25, low: 8, high: 3.25, under: 10.5 } as const;
const POST = { top: [9.5, 14.5], foot: [8.5, 15.5], floor: 21 } as const;

/** Lectern: a speaker's stand, its slanted desk on a post. Outline only. */
export default defineIcon({
  id: 'lectern',
  tier: 'standard',
  tags: ['podium', 'pulpit', 'speech', 'lecture', 'presentation', 'stand'],
  category: 'communication',
  parts: ({ p, s }) => ({
    desk: part([
      polygon([
        [...p(DESK.l, DESK.low), s(1.2)],
        [...p(DESK.r, DESK.high), s(1.5)],
        [...p(DESK.r, DESK.under), s(1.5)],
        [...p(DESK.l, DESK.under), s(1.2)],
      ]),
    ]),
    stand: part([
      polyline([p(POST.top[0], DESK.under), [...p(POST.foot[0], POST.floor), 0]]),
      polyline([p(POST.top[1], DESK.under), [...p(POST.foot[1], POST.floor), 0]]),
      line(p(5, POST.floor), p(19, POST.floor)),
    ]),
  }),
});
