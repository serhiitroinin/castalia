import { defineIcon, line, part, polygon, polyline } from '@castalia/dsl';

/**
 * Bin: a lid bar with a centred handle over a tall straight-walled body with one central rib. The bin
 * is an open form (its opening is under the lid), so the open-form signature squares the lid's
 * right end, the icon's top-right terminal. Ribs and walls sit on the 16px pixel grid.
 * Hover lifts the lid around its left end.
 */
export default defineIcon({
  id: 'trash',
  tier: 'standard',
  tags: ['delete', 'bin', 'garbage', 'remove'],
  category: 'actions',
  solid: true,
  parts: ({ p, r, solid, display }) => {
    // Rule 3: the single rib is a lone stem, so it sits on the 11.25 pixel column at UI sizes.
    const ax = display ? 12 : 11.25;
    const rim = 6.75;
    // Solid: the body starts a stroke plus the gap token below the lid so the fill stays apart.
    const top = solid ? rim + 3.25 : rim;
    const body: [number, number, number][] = [
      [...p(5.25, top), solid ? r.detail : 0],
      [...p(5.25, 20.25), r.inner],
      [...p(18.75, 20.25), r.inner],
      [...p(18.75, top), solid ? r.detail : 0],
    ];
    return {
      lid: part(
        [
          line(p(3, rim), p(21, rim)),
          polyline([p(9.75, rim), [...p(9.75, 3), r.detail], [...p(14.25, 3), r.detail], p(14.25, rim)], { signature: 'none' }),
        ],
        { origin: p(3, rim) },
      ),
      body: solid
        ? polygon(body, { fill: true })
        : part([polyline(body, { signature: 'none' }), line(p(ax, 10.5), p(ax, 16.5))], { signature: 'none' }),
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
