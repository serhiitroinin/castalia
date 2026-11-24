import { amplitudes, container, defineIcon, polygon } from '@castalia/dsl';

/**
 * Ribbon bookmark on the full 13.5-wide column, centred on the grid. The top-left takes the outer
 * radius so the sharp top-right reads as the deliberate contrast; the notched tail is a feature
 * (kept): a 45° V whose apex rises 6.75, half the height, so the two feet read as a ribbon cut at 16px
 * and the tail is as deliberate as the sharp corner above it.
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
          [...p(5.25, 3.75), r.outer],
          [...p(18.75, 3.75), r.outer],
          [...p(18.75, 20.25), r.detail],
          [...p(12, 13.5), r.detail],
          [...p(5.25, 20.25), r.detail],
        ],
        { fill: true, gap: { at: p(18.75, 9), mode: 'break', priority: 1 } },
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
