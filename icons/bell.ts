import { amplitudes, defineIcon, line, motionCharacters, part, path, transformPath } from '@castalia/dsl';

const { precise, playful } = motionCharacters;

/**
 * Bell: dome r 6 flaring into a soft rim, a clapper arc below, a knob from 20px and a highlight
 * (upper left) from 24px. Solid: filled body with the highlight cut out; clapper and knob stay drawn.
 */
export default defineIcon({
  id: 'bell',
  tier: 'standard',
  tags: ['notification', 'alert', 'reminder', 'alarm'],
  category: 'communication',
  solid: true,
  parts: ({ p, s }) => {
    const T = (d: string): string => transformPath(d, { scale: s(1) });
    return {
      body: part(
        [
          path(T('M4.5 15.75c1-.6 1.5-1.6 1.5-3.1v-3.4a6 6 0 0 1 12 0v3.4c0 1.5.5 2.5 1.5 3.1Z'), { fill: true }),
          line(p(12, 3.25), p(12, 2.25), { min: 20 }),
          path(T('M9 9.5a3.2 3.2 0 0 1 1.9-2.8'), { knock: true, min: 24 }),
        ],
        { origin: p(12, 2.25) },
      ),
      clapper: part(path(T('M10 20.25a2.2 2.2 0 0 0 4 0')), { origin: p(12, 15.75) }),
    };
  },
  motion: {
    recipes: [
      {
        // Precise: one small swing, settles fast.
        name: 'swing',
        trigger: 'hover',
        character: 'precise',
        tracks: [
          {
            part: 'body',
            property: 'rotate',
            duration: precise.duration,
            easing: precise.easing,
            keyframes: [
              { at: 0, value: 0 },
              { at: 0.35, value: amplitudes.rotate[precise.amplitude] },
              { at: 0.7, value: -amplitudes.rotate[precise.amplitude] / 2 },
              { at: 1, value: 0 },
            ],
          },
          {
            part: 'clapper',
            property: 'rotate',
            duration: precise.duration,
            easing: precise.easing,
            keyframes: [
              { at: 0, value: 0 },
              { at: 0.35, value: -amplitudes.rotate[precise.amplitude] },
              { at: 1, value: 0 },
            ],
          },
        ],
      },
      {
        // Playful: a full ring, clapper lagging the body.
        name: 'shake',
        trigger: 'hover',
        character: 'playful',
        stagger: 40,
        tracks: [
          {
            part: 'body',
            property: 'rotate',
            duration: playful.duration,
            easing: playful.easing,
            keyframes: [
              { at: 0, value: 0 },
              { at: 0.2, value: amplitudes.rotate[playful.amplitude] },
              { at: 0.45, value: -amplitudes.rotate[playful.amplitude] * 0.7 },
              { at: 0.7, value: amplitudes.rotate[playful.amplitude] * 0.3 },
              { at: 1, value: 0 },
            ],
          },
          {
            part: 'clapper',
            property: 'rotate',
            duration: playful.duration,
            easing: playful.easing,
            keyframes: [
              { at: 0, value: 0 },
              { at: 0.25, value: -amplitudes.rotate[playful.amplitude] },
              { at: 0.5, value: amplitudes.rotate[playful.amplitude] * 0.6 },
              { at: 1, value: 0 },
            ],
          },
        ],
      },
    ],
  },
});
