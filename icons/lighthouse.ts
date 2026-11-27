import { defineIcon, line, part, polygon, polyline } from '@castalia/dsl';

/**
 * Lighthouse: a tapering tower with one band round its middle, the lantern room on top under a pointed roof, and
 * from 20 a beam reaching out to each side. No solid.
 */
export default defineIcon({
  id: 'lighthouse',
  tier: 'standard',
  tags: ['beacon', 'coast', 'sea', 'harbour', 'navigation', 'landmark'],
  category: 'maps',
  parts: ({ p, s }) => {
    const v = (x: number, y: number, r = 0): [number, number, number] => [...p(x, y), s(r)];
    // The tower's sides at the band.
    const bandY = 15.5;
    const side = 9.25 - ((bandY - 10) / 11.25) * 2.25;
    return {
      tower: part(
        [
          polygon([v(9.25, 10, 1.2), v(14.75, 10, 1.2), v(17, 21.25, 1.2), v(7, 21.25, 1.2)]),
          line(p(side, bandY), p(24 - side, bandY)),
        ],
        { origin: p(12, 21.25) },
      ),
      lantern: part(
        [polyline([v(9.75, 10), v(9.75, 5.5), v(14.25, 5.5), v(14.25, 10)]), polygon([v(8.25, 5.5, 1.2), v(12, 2.75, 1.5), v(15.75, 5.5, 1.2)])],
        { origin: p(12, 7.5) },
      ),
      beams: part(
        [line(p(2.75, 6.25), p(5.25, 7.25), { min: 20 }), line(p(21.25, 6.25), p(18.75, 7.25), { min: 20 })],
        { origin: p(12, 7.5) },
      ),
    };
  },
});
