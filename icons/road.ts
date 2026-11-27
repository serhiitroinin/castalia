import { defineIcon, line, part } from '@castalia/dsl';

/**
 * The road in perspective (UI units, centrelines): its edges run from the full width (`l` to 24 − `l`) at the floor in to `top` either
 * side of the centre at the horizon; the centre line is dashed, the dashes shortening toward the horizon.
 */
export const ROAD = { floor: 21.25, horizon: 2.75, l: 2.75, top: 3.75, dashes: [[16.75, 21.25], [9.75, 12.75], [2.75, 5.25]] } as const;

/**
 * Road: a straight road running away to the horizon, two edges drawing in and a dashed centre line whose dashes
 * shorten with distance. The far dash ships from 20 (at 16 it would crowd the edges). No solid.
 */
export default defineIcon({
  id: 'road',
  tier: 'standard',
  tags: ['street', 'highway', 'drive', 'lane', 'travel', 'journey'],
  category: 'maps',
  parts: ({ p }) => {
    const { floor, horizon, l, top, dashes } = ROAD;
    return {
      edges: part([line(p(12 - top, horizon), p(l, floor)), line(p(12 + top, horizon), p(24 - l, floor))]),
      centre: part(dashes.map(([a, b], i) => line(p(12, a), p(12, b), i === 2 ? { min: 20 } : {}))),
    };
  },
});
