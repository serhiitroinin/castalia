import { defineIcon, dot, line, part, path, polygon, transformPath } from '@castalia/dsl';

/**
 * Church: a nave with low wings either side of a central tower, the tower rising to a spire with a cross on its
 * tip, a round-arched door on the ground and, from 24, a round window above it. One outline, no solid.
 */
export default defineIcon({
  id: 'church',
  tier: 'rich',
  tags: ['chapel', 'christian', 'worship', 'religion', 'cross', 'parish'],
  category: 'maps',
  parts: ({ p, s }) => {
    const T = (d: string): string => transformPath(d, { scale: s(1) });
    return {
      church: part(
        [
          polygon([
            [...p(3.5, 21.25), s(1.5)],
            [...p(3.5, 15.25), s(1.2)],
            [...p(9.25, 12.25), s(1.2)],
            [...p(9.25, 8.75), s(1.2)],
            [...p(12, 6), s(1.2)],
            [...p(14.75, 8.75), s(1.2)],
            [...p(14.75, 12.25), s(1.2)],
            [...p(20.5, 15.25), s(1.2)],
            [...p(20.5, 21.25), s(1.5)],
          ]),
          path(T('M9.75 21.25V18.5A2.25 2.25 0 0 1 14.25 18.5V21.25')),
          dot(p(12, 12.5), undefined, { min: 24 }),
        ],
        { origin: p(12, 21.25) },
      ),
      cross: part([line(p(12, 6), p(12, 2.25)), line(p(10.5, 3.5), p(13.5, 3.5))], { origin: p(12, 6) }),
    };
  },
});
