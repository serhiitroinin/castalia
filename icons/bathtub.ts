import { defineIcon, line, part, polyline } from '@castalia/dsl';

/** The tub (UI units, centrelines): a rim at `rim` overhanging the walls, the basin down to `base`, feet to the floor. */
const TUB = { rim: 10.5, base: 17.5, floor: 21.25, l: 4, r: 20 } as const;

/**
 * Bathtub: side-on, a freestanding tub with a deep rounded basin (reach 4.5) under an overhanging rim, two short
 * feet and a tap rising at the left end, its spout turned over the water. No solid.
 */
export default defineIcon({
  id: 'bathtub',
  tier: 'standard',
  tags: ['bath', 'tub', 'bathroom', 'soak', 'hotel', 'spa'],
  category: 'home',
  parts: ({ p, s }) => {
    const { rim, base, floor, l, r } = TUB;
    return {
      tub: part([
        line(p(2.75, rim), p(21.25, rim)),
        polyline([
          [...p(l, rim), 0],
          [...p(l, base), s(4.5)],
          [...p(r, base), s(4.5)],
          [...p(r, rim), 0],
        ]),
      ]),
      feet: part([line(p(7.5, base), p(7.5, floor)), line(p(16.5, base), p(16.5, floor))]),
      tap: part([
        polyline([
          [...p(5.5, rim), 0],
          [...p(5.5, 4.5), s(2)],
          [...p(9.5, 4.5), s(1.2)],
          [...p(9.5, 6.25), 0],
        ]),
      ]),
    };
  },
});
