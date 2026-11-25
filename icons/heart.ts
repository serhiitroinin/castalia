import { amplitudes, defineIcon, motionCharacters, part, path, transformPath } from '@castalia/dsl';

const { precise, playful } = motionCharacters;

/** 20 and up: the heart as drawn. */
const heart = 'M12 6.8C11 5.1 9.5 4.25 7.9 4.25C5.2 4.25 3 6.5 3 9.25c0 5 6 9.2 9 11.1c3-1.9 9-6.1 9-11.1c0-2.75-2.2-5-4.9-5c-1.6 0-3.1.85-4.1 2.55Z';

/**
 * 16 (stroke 2.25): the same heart hinted to the pixel grid. The sides sit at 3.375 / 20.625
 * (2.25 / 13.75 px), so the point and notch stay on x = 12 (8 px) and the two halves rasterise as
 * mirror images instead of snapping a quarter pixel right. The lobes' widest point drops to 9.75 and
 * the lower curve is a little fuller, which gives the sides a longer near-vertical run on one pixel column.
 */
const heart16 =
  'M12 7C11 5.1 9.5 4.25 7.9 4.25C5.2 4.25 3.375 7 3.375 9.75C3.375 14.25 9 18.9 12 20.25C15 18.9 20.625 14.25 20.625 9.75C20.625 7 18.8 4.25 16.1 4.25C14.5 4.25 13 5.1 12 7Z';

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
  parts: ({ p, s, stroke }) => {
    const T = (d: string): string => transformPath(d, { scale: s(1) });
    return {
      heart: part(
        [
          path(
            T(stroke / s(1) > 2 ? heart16 : heart),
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
