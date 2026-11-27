import { defineIcon, dot, line, part, polygon } from '@castalia/dsl';

/**
 * City: a skyline of three buildings of different heights standing side by side on the ground, the tallest in the
 * middle, sharing their walls; from 20 a few windows. No solid.
 */
export default defineIcon({
  id: 'city',
  tier: 'standard',
  tags: ['skyline', 'town', 'urban', 'buildings', 'downtown', 'metropolis'],
  category: 'maps',
  parts: ({ p, s }) => {
    const v = (x: number, y: number, r = 1.2): [number, number, number] => [...p(x, y), s(r)];
    const sky = polygon([
      v(2.75, 21.25, 0),
      v(2.75, 10),
      v(8, 10, 0),
      v(8, 2.75),
      v(14.5, 2.75),
      v(14.5, 7.25, 0),
      v(21.25, 7.25),
      v(21.25, 21.25, 0),
    ]);
    const windows = [
      [5.375, 15.25],
      [11.25, 7],
      [11.25, 11],
      [17.875, 12.25],
    ].map(([x, y]) => dot(p(x!, y!), undefined, { min: 20 }));
    return {
      skyline: part([sky, line(p(8, 10), p(8, 21.25)), line(p(14.5, 7.25), p(14.5, 21.25))], { origin: p(12, 21.25) }),
      windows: part(windows, { origin: p(12, 12) }),
    };
  },
});
