import { defineIcon, line, part, polygon, polyline } from '@castalia/dsl';

/**
 * Bin: a lid bar (overhanging the body by 1.5 a side) with a flat handle, sitting one clear pixel
 * (at 16px) above a straight-walled body (walls on the 5.25 / 18.75 pixel columns, so they
 * stay crisp at 16px and the bin stands upright instead of tapering into a pot). Outline and solid
 * share that separate lid, which is also what the hover lift opens. The lid sits on the 8.25 pixel
 * row and the walls' caps end the 1.5 gap token below it (10.625): one even clear pixel across the width at
 * 16px, so the lid reads as resting on the bin rather than floating (two pixels read as detached).
 * The handle's top sits on the 3.75 pixel row (on 3 it fell between rows and greyed out at 16px),
 * which leaves a two-pixel counter under it.
 * Two ribs on the 9.75 / 14.25 pixel columns split the body in even thirds: a single rib read as a
 * keyhole (a padlock) at 16px. The bin is an open form (its opening is under the lid), so the open-form signature
 * squares the lid's right end. The lid line forces it (`'here'`: its best candidate, the right
 * end, hidden or not), so the bin never loses its mark to the touch slack at the lid ends. Hover lifts the lid around its left end.
 */
export default defineIcon({
  id: 'trash',
  tier: 'standard',
  tags: ['delete', 'bin', 'garbage', 'remove'],
  category: 'actions',
  solid: true,
  parts: ({ p, r, solid }) => {
    const rim = 8.25;
    // The walls' round caps end at 10.625, the 1.5 ink gap under the lid: one clear pixel at 16px.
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
          polyline([p(9.75, rim), [...p(9.75, 3.75), r.detail], [...p(14.25, 3.75), r.detail], p(14.25, rim)], { signature: 'none' }),
        ],
        { origin: p(3.75, rim) },
      ),
      body: solid
        ? polygon(body, { fill: true })
        : part(
            [
              polyline(body, { signature: 'none' }),
              line(p(9.75, 13.5), p(9.75, 17.25)),
              line(p(14.25, 13.5), p(14.25, 17.25)),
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
