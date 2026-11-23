import { container, defineIcon, line, part, polygon, polyline, roundedRect } from '@castalia/dsl';

/**
 * Bin: a lid slab (a container, so its top-right takes the signature corner) over a tapered,
 * open body with two ribs. No handle: the slab is the lid. Hover lifts the lid around its left hinge.
 */
export default defineIcon({
  id: 'trash',
  tier: 'standard',
  tags: ['delete', 'bin', 'garbage', 'remove'],
  category: 'actions',
  solid: true,
  parts: ({ p, s, r, solid }) => {
    const rim = 8.25;
    // Solid: the body starts a stroke plus the gap token below the lid so the two fills stay apart.
    const top = solid ? rim + 3.25 : rim;
    const inset = ((top - rim) / (20.25 - rim)) * 1.125;
    const body: [number, number, number][] = [
      [...p(5.25 + inset, top), solid ? r.detail : 0],
      [...p(6.375, 20.25), r.inner],
      [...p(17.625, 20.25), r.inner],
      [...p(18.75 - inset, top), solid ? r.detail : 0],
    ];
    return {
      lid: part(container(roundedRect(s(3.75), s(3.75), s(16.5), s(4.5), r.inner, { fill: true })), { origin: p(3.75, rim) }),
      body: solid
        ? polygon(body, { fill: true })
        : part([polyline(body), line(p(9.75, 11.25), p(9.75, 17.25)), line(p(14.25, 11.25), p(14.25, 17.25))]),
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
