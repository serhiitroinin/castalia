import { defineIcon, line, part, roundedRect } from '@castalia/dsl';

/**
 * The table (UI units, centrelines): a squircle plank for the top (4.5 deep, so a stroke of air stays inside it
 * at 16), two legs splaying out from under it to the ground, and the bench seat across the legs.
 */
const TABLE = { l: 2.75, r: 21.25, t: 4.25, b: 8.75, legs: [[8.25, 4.75], [15.75, 19.25]], foot: 21.25, seat: 15.25 } as const;

/**
 * Picnic-table: seen from the end, the plank top on two splayed legs with the bench seat running across them
 * low down. The top is a plank, not a line, so it reads as a table first. No solid.
 */
export default defineIcon({
  id: 'picnic-table',
  tier: 'standard',
  tags: ['picnic', 'bench', 'outdoor table', 'camping', 'park', 'lunch'],
  category: 'maps',
  parts: ({ p, s }) => {
    const { l, r, t, b, legs, foot, seat } = TABLE;
    return {
      top: part([roundedRect(...p(l, t), s(r - l), s(b - t), s(2))]),
      legs: part([
        ...legs.map(([top, bottom]) => line(p(top, b), p(bottom, foot))),
        line(p(l, seat), p(r, seat)),
      ]),
    };
  },
});
