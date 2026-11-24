import { defineIcon, line, part, polygon, polyline } from '@castalia/dsl';

/**
 * Bin: a lid bar (overhanging the body by 1.5 a side) with a flat handle, floating a stroke plus
 * the gap token above a straight-walled body (walls on the 5.25 / 18.75 pixel columns, so they
 * stay crisp at 16px and the bin stands upright instead of tapering into a pot). Outline and solid
 * share that floating lid, which is also what the hover lift opens. One short rib, held well
 * below the lid so it cannot read as a stem hanging from it, sits on the 11.25 pixel column
 * (rule 3). The bin is an open form (its opening is under the lid), so the open-form signature
 * squares the lid's right end. The lid line forces it (`'here'`: its best candidate, the right
 * end, hidden or not), so the bin never loses its mark to the touch slack at the lid ends. Hover lifts the lid around its left end.
 */
export default defineIcon({
  id: 'trash',
  tier: 'standard',
  tags: ['delete', 'bin', 'garbage', 'remove'],
  category: 'actions',
  solid: true,
  parts: ({ p, r, solid, display }) => {
    const ax = display ? 12 : 11.25;
    const rim = 6.75;
    // The body starts a stroke plus the gap token below the lid, so the lid floats free of it.
    const top = rim + 3.25;
    const body: [number, number, number][] = [
      [...p(5.25, top), solid ? r.detail : 0],
      [...p(5.25, 20.25), r.inner],
      [...p(18.75, 20.25), r.inner],
      [...p(18.75, top), solid ? r.detail : 0],
    ];
    return {
      lid: part(
        [
          line(p(3.75, rim), p(20.25, rim), { signature: 'here' }),
          polyline([p(9.75, rim), [...p(9.75, 3), r.detail], [...p(14.25, 3), r.detail], p(14.25, rim)], { signature: 'none' }),
        ],
        { origin: p(3.75, rim) },
      ),
      body: solid
        ? polygon(body, { fill: true })
        : part(
            [
              polyline(body, { signature: 'none' }),
              // Rule 3: a lone rib is a stem, so it sits on the 11.25 pixel column at UI sizes.
              line(p(ax, 12.75), p(ax, 17.25)),
            ],
            { signature: 'none' },
          ),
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
