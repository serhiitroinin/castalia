import { defineIcon, line, part, polygon } from '@castalia/dsl';

/**
 * Castle: one outline. Two towers, each with a single crenel, a lower curtain wall between them and an arched gate
 * cut up into the wall from the ground; from 24 an arrow slit in each tower. No solid.
 */
export default defineIcon({
  id: 'castle',
  tier: 'rich',
  tags: ['fortress', 'palace', 'kingdom', 'medieval', 'landmark', 'tower'],
  category: 'maps',
  parts: ({ p, s }) => {
    const v = (x: number, y: number, r = 1.2): [number, number, number] => [...p(x, y), s(r)];
    const tower = (m: (x: number) => number) => [v(m(9), 9.5), v(m(9), 3), v(m(7.5), 3), v(m(7.5), 5.5), v(m(4.5), 5.5), v(m(4.5), 3), v(m(3), 3), v(m(3), 21.25)];
    const L = (x: number) => x;
    const R = (x: number) => 24 - x;
    const outline = [
      ...tower(L).reverse(),
      ...tower(R),
      v(14.25, 21.25, 0),
      v(14.25, 15.25, 2),
      v(9.75, 15.25, 2),
      v(9.75, 21.25, 0),
    ];
    return {
      walls: part([polygon(outline)], { origin: p(12, 21.25) }),
      slits: part(
        [line(p(6, 10.5), p(6, 13.5), { min: 24 }), line(p(18, 10.5), p(18, 13.5), { min: 24 })],
        { origin: p(12, 12) },
      ),
    };
  },
});
