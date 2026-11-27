import { defineIcon, line, part } from '@castalia/dsl';

/**
 * The ladder (UI units, centrelines): two upright rails at x 6.25 / 17.75 from the top (y 2.75) to the floor
 * (21.25), and three rungs 5.5 apart (7, 12.5, 18) running rail to rail. The top and bottom rungs sit well in from
 * the rail ends so the rails read as uprights, not as a box. Rails stay vertical: splayed rails slant every rung
 * end off the pixel grid at 16.
 */
const RAIL = { top: 2.75, floor: 21.25, x: [6.25, 17.75] } as const;
const RUNGS = [7, 12.5, 18] as const;

/** Ladder: two rails, three rungs between. No solid. */
export default defineIcon({
  id: 'ladder',
  tier: 'standard',
  tags: ['steps', 'climb', 'rungs', 'equipment', 'construction', 'career'],
  category: 'tools',
  parts: ({ p }) => {
    const [l, r] = RAIL.x;
    return {
      rails: part(RAIL.x.map((x) => line(p(x, RAIL.top), p(x, RAIL.floor)))),
      rungs: part(RUNGS.map((y) => line(p(l, y), p(r, y)))),
    };
  },
});
