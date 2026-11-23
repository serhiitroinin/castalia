import { circle, defineIcon, line, part } from '@castalia/dsl';

/** Clock: full circle keyline, minute and hour hands pivoting on the centre. Loops while loading. */
export default defineIcon({
  id: 'clock',
  tier: 'lean',
  tags: ['time', 'hour', 'history', 'pending', 'wait'],
  category: 'time',
  parts: ({ p, s }) => ({
    face: circle(p(12, 12), s(9.125), {
      gap: { at: p(18.45, 5.55), mode: 'break' },
    }),
    minute: part(line(p(12, 6.5), p(12, 12)), { origin: p(12, 12) }),
    hour: part(line(p(12, 12), p(15.25, 13.875)), { origin: p(12, 12) }),
  }),
  motion: {
    recipes: [
      {
        name: 'spin',
        trigger: 'loop',
        tracks: [
          {
            part: 'minute',
            property: 'rotate',
            duration: 'xl',
            easing: 'linear',
            keyframes: [
              { at: 0, value: 0 },
              { at: 1, value: 360 },
            ],
          },
          {
            part: 'hour',
            property: 'rotate',
            duration: 'xl',
            easing: 'linear',
            keyframes: [
              { at: 0, value: 0 },
              { at: 1, value: 30 },
            ],
          },
        ],
      },
    ],
  },
});
