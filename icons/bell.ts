import { amplitudes, arc, defineIcon, line, motionCharacters, part, path } from '@castalia/dsl';

const { precise, playful } = motionCharacters;

/**
 * Notification bell. Body swings from its crown, clapper from the rim.
 * Two hover treatments: `swing` (precise) and `shake` (playful).
 */
export default defineIcon({
  id: 'bell',
  tier: 'standard',
  tags: ['notification', 'alert', 'reminder', 'alarm'],
  category: 'communication',
  solid: true,
  parts: ({ p, s, solid }) => {
    const n = (v: number): number => s(v);
    const dome =
      `M${n(5.5)} ${n(16.5)}C${n(6.5)} ${n(15)} ${n(6.5)} ${n(13.5)} ${n(6.5)} ${n(9.5)}` +
      `A${n(5.5)} ${n(5.5)} 0 0 1 ${n(17.5)} ${n(9.5)}` +
      `C${n(17.5)} ${n(13.5)} ${n(17.5)} ${n(15)} ${n(18.5)} ${n(16.5)}` +
      (solid ? 'Z' : '');
    return {
      body: part(
        [
          path(dome, { fill: true, gap: { at: p(18.5, 16.5), mode: 'meet' } }),
          line(p(3.5, 16.5), p(20.5, 16.5)),
        ],
        { origin: p(12, 4) },
      ),
      clapper: part(arc(p(12, 19.5), s(1.6), 0, 180), { origin: p(12, 16.5) }),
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
