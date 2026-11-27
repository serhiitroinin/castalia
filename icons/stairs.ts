import { defineIcon, part, polygon } from '@castalia/dsl';

/**
 * The flight (UI units, centrelines): `n` equal steps rising left to right from the floor to the top, each tread
 * and riser `step` long, closed by the wall on the right and the floor, so the stair reads as a solid block.
 */
export const FLIGHT = { l: 2.75, r: 21.25, floor: 21.25, top: 2.75, n: 4 } as const;

/**
 * Stairs: a flight of four steps rising to the right, drawn as one closed block (treads and risers, the wall and the
 * floor), soft joints at every step. No solid.
 */
export default defineIcon({
  id: 'stairs',
  tier: 'standard',
  tags: ['staircase', 'steps', 'climb', 'floor', 'level', 'upstairs'],
  category: 'maps',
  parts: ({ p, s }) => {
    const { l, r, floor, top, n } = FLIGHT;
    const dx = (r - l) / n;
    const dy = (floor - top) / n;
    const pts: [number, number, number][] = [[...p(l, floor), s(1.5)]];
    for (let i = 0; i < n; i++) {
      pts.push([...p(l + i * dx, floor - (i + 1) * dy), s(1.2)]);
      pts.push([...p(l + (i + 1) * dx, floor - (i + 1) * dy), s(1.2)]);
    }
    pts[pts.length - 1]![2] = s(1.5);
    pts.push([...p(r, floor), s(1.5)]);
    return { flight: part([polygon(pts)]) };
  },
});
