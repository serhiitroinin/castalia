import { defineIcon, part, path, polygon } from '@castalia/dsl';

/**
 * The tent (UI units, centrelines): one closed A-frame from the ridge `apex` down to the ground corners at `floor`,
 * and the door: its fixed edge straight down the middle from `door`, its flap tied back in a curve to `flap` on the
 * ground.
 */
export const TENT = { apex: [12, 2.75] as const, l: 2.75, r: 21.25, floor: 18.75, door: 8.75, flap: 16.25 } as const;

/**
 * Tent: a closed A-frame tent from the front, its door flap tied back to one side. No crossed poles or ground line.
 * No solid.
 */
export default defineIcon({
  id: 'tent',
  tier: 'rich',
  tags: ['camping', 'campsite', 'outdoors', 'camp', 'hiking', 'adventure'],
  category: 'maps',
  parts: ({ p, s }) => {
    const { apex, l, r, floor, door, flap } = TENT;
    const [ax, ay] = apex;
    const P = (x: number, y: number): string => p(x, y).map((v) => +v.toFixed(4)).join(' ');
    return {
      tent: part([
        polygon([
          [...p(ax, ay), s(2)],
          [...p(r, floor), s(1.5)],
          [...p(l, floor), s(1.5)],
        ]),
      ]),
      door: part([
        path(`M${P(ax, floor)}L${P(ax, door)}Q${P(ax + 1, 14.75)} ${P(flap, floor)}`),
      ], { origin: p(ax, floor) }),
    };
  },
});
