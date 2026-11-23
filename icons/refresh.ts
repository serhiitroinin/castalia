import { arc, defineIcon, part, polyline } from '@castalia/dsl';

/**
 * Refresh: a 315° clockwise arc ending top-right in an L head. At 45° the head's
 * arms are axis-aligned, so they stay crisp at 16px. Loops while loading.
 */
export default defineIcon({
  id: 'refresh',
  tier: 'lean',
  tags: ['reload', 'sync', 'update', 'retry', 'rotate'],
  category: 'actions',
  parts: ({ p, s }) => {
    const R = 8.25;
    const arm = 3;
    const ex = 12 + R * Math.SQRT1_2;
    const ey = 12 - R * Math.SQRT1_2;
    return {
      loop: part([arc(p(12, 12), s(R), 0, 315), polyline([p(ex, ey - arm), p(ex, ey), p(ex - arm, ey)])], {
        origin: p(12, 12),
      }),
    };
  },
  motion: {
    recipes: [
      {
        name: 'spin',
        trigger: 'loop',
        tracks: [
          {
            part: 'loop',
            property: 'rotate',
            duration: 'xl',
            easing: 'linear',
            keyframes: [
              { at: 0, value: 0 },
              { at: 1, value: 360 },
            ],
          },
        ],
      },
    ],
  },
});
