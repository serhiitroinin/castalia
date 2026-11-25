import { amplitudes, defineIcon, motionCharacters, part, path, transformPath } from '@castalia/dsl';

const { precise, playful } = motionCharacters;

/**
 * Heart: full lobes, a soft notch and a rounded point, with a highlight (upper left) from 24px.
 * Solid: filled with the highlight cut out.
 */
export default defineIcon({
  id: 'heart',
  tier: 'lean',
  tags: ['like', 'favourite', 'love', 'health'],
  category: 'social',
  solid: true,
  parts: ({ p, s }) => {
    const T = (d: string): string => transformPath(d, { scale: s(1) });
    return {
      heart: part(
        [
          path(
            T('M12 6.8C11 5.1 9.5 4.25 7.9 4.25C5.2 4.25 3 6.5 3 9.25c0 5 6 9.2 9 11.1c3-1.9 9-6.1 9-11.1c0-2.75-2.2-5-4.9-5c-1.6 0-3.1.85-4.1 2.55Z'),
            { fill: true },
          ),
          path(T('M6.25 9.25a2.3 2.3 0 0 1 1.8-1.9'), { knock: true, min: 24 }),
        ],
        { origin: p(12, 12) },
      ),
    };
  },
  motion: {
    recipes: [
      {
        // Precise: a double heartbeat, small.
        name: 'beat',
        trigger: 'hover',
        character: 'precise',
        tracks: [
          {
            part: 'heart',
            property: 'scale',
            duration: precise.duration,
            easing: precise.easing,
            keyframes: [
              { at: 0, value: 1 },
              { at: 0.3, value: 1 + 2 * amplitudes.scale[precise.amplitude] },
              { at: 0.55, value: 1 },
              { at: 0.8, value: 1 + amplitudes.scale[precise.amplitude] },
              { at: 1, value: 1 },
            ],
          },
        ],
      },
      {
        // Playful: one big springy pop.
        name: 'pop',
        trigger: 'hover',
        character: 'playful',
        tracks: [
          {
            part: 'heart',
            property: 'scale',
            duration: playful.duration,
            easing: playful.easing,
            keyframes: [
              { at: 0, value: 1 },
              { at: 0.4, value: 1 + amplitudes.scale[playful.amplitude] },
              { at: 1, value: 1 },
            ],
          },
        ],
      },
      {
        // Liked: settles in from slightly small while the solid heart fades in.
        name: 'like',
        trigger: 'state',
        tracks: [
          {
            part: 'heart',
            property: 'scale',
            duration: 'md',
            easing: 'spring.bouncy',
            keyframes: [
              { at: 0, value: 1 - amplitudes.scale.lg },
              { at: 1, value: 1 },
            ],
          },
        ],
      },
    ],
  },
});
