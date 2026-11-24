import { amplitudes, container, defineIcon, polygon } from '@castalia/dsl';

/**
 * Ribbon bookmark, 10.5 wide (a slim ribbon, not a tag), centred on the grid and the full live
 * height. At this width the signature chamfer takes the 3 leg (two pixels at 16px), so the cut stays
 * a small accent and the top keeps a clear flat run; at 13.5 wide it would take the 4.5 leg and the
 * shape turns into a squat shield. The notched tail is a feature (kept): a V whose apex rises 6 (on
 * the 14.25 pixel row), a wider angle than a half-height notch, so the two feet read as a ribbon cut
 * at 16px instead of a narrow slot, and the body above the notch reads as the ribbon.
 */
export default defineIcon({
  id: 'bookmark',
  tier: 'lean',
  tags: ['save', 'saved', 'favourite', 'later', 'read'],
  category: 'actions',
  solid: true,
  parts: ({ p, r }) => ({
    ribbon: container(
      polygon(
        [
          [...p(6.75, 3.75), r.outer],
          [...p(17.25, 3.75), r.outer],
          [...p(17.25, 20.25), r.detail],
          [...p(12, 14.25), r.detail],
          [...p(6.75, 20.25), r.detail],
        ],
        { fill: true, gap: { at: p(17.25, 9), mode: 'break', priority: 1 } },
      ),
      { keep: [2, 3, 4] },
    ),
  }),
  motion: {
    recipes: [
      {
        // Saved: the ribbon drops in from slightly above while the solid ribbon fades in.
        name: 'save',
        trigger: 'state',
        tracks: [
          {
            part: 'ribbon',
            property: 'translate',
            duration: 'md',
            easing: 'spring.snappy',
            keyframes: [
              { at: 0, value: [0, -amplitudes.translate.md] },
              { at: 1, value: [0, 0] },
            ],
          },
        ],
      },
    ],
  },
});
