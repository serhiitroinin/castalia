import { container, defineIcon, line, part, polygon, polyline } from '@castalia/dsl';

/** Bin with a hinged lid. Hover lifts the lid around its left hinge. */
export default defineIcon({
  id: 'trash',
  tier: 'standard',
  tags: ['delete', 'bin', 'garbage', 'remove'],
  category: 'actions',
  solid: true,
  parts: ({ p, r, solid }) => {
    const body: [number, number, number][] = [
      [...p(5.5, 6.5), 0],
      [...p(6.5, 21), r.inner],
      [...p(17.5, 21), r.inner],
      [...p(18.5, 6.5), 0],
    ];
    return {
      lid: part(
        [
          line(p(3.5, 6.5), p(20.5, 6.5)),
          polyline([p(9, 6.5), [...p(9, 3.25), r.detail], [...p(15, 3.25), r.detail], p(15, 6.5)], {
            gap: { at: p(15, 6.5), mode: 'meet' },
          }),
        ],
        { origin: p(3.5, 6.5) },
      ),
      body: solid
        ? container(polygon(body, { fill: true }))
        : part([
            container(polyline(body, { gap: { at: p(18.5, 6.5), mode: 'meet', priority: 1 } })),
            line(p(10, 10.5), p(10, 17)),
            line(p(14, 10.5), p(14, 17)),
          ]),
    };
  },
  motion: {
    recipes: [
      {
        name: 'lift',
        trigger: 'hover',
        tracks: [
          {
            part: 'lid',
            property: 'rotate',
            duration: 'md',
            easing: 'ease.back-out',
            keyframes: [
              { at: 0, value: 0 },
              { at: 0.45, value: -15 },
              { at: 1, value: 0 },
            ],
          },
          {
            part: 'lid',
            property: 'translate',
            duration: 'md',
            easing: 'ease.out',
            keyframes: [
              { at: 0, value: [0, 0] },
              { at: 0.45, value: [0, -1] },
              { at: 1, value: [0, 0] },
            ],
          },
        ],
      },
    ],
  },
});
