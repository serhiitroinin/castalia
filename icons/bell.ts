import { amplitudes, defineIcon, dot, line, motionCharacters, part, path } from '@castalia/dsl';

const { precise, playful } = motionCharacters;

/**
 * Notification bell: a hand bell with straight sides (pixel columns 6.75/17.25) that kink into a
 * flared rim on the 17.25 row, and a small round clapper hanging free below it, so rim and
 * clapper never fuse at 16px. The house corner sits on the right lip: the rim ends square where
 * the flare lands on it, so that lip is one sharp, mitred corner and the left lip stays round.
 * Body swings from its crown, clapper from the rim.
 * Two hover treatments: `swing` (precise) and `shake` (playful).
 */
const V = { cy: 9.75, ar: 5.25, sh: 14.25, rim: 17.25, fl: 3, clapper: 20.25 } as const;

export default defineIcon({
  id: 'bell',
  tier: 'standard',
  tags: ['notification', 'alert', 'reminder', 'alarm'],
  category: 'communication',
  solid: true,
  parts: ({ p, s, solid }) => {
    const n = (v: number): number => s(v);
    const { cy, ar, sh, rim, fl } = V;
    const L = 12 - ar;
    const Rx = 12 + ar;
    const lip = Rx + fl;
    const dome =
      `M${n(L - fl)} ${n(rim)}L${n(L)} ${n(sh)}L${n(L)} ${n(cy)}` +
      `A${n(ar)} ${n(ar)} 0 0 1 ${n(Rx)} ${n(cy)}` +
      `L${n(Rx)} ${n(sh)}L${n(lip)} ${n(rim)}` +
      (solid ? 'Z' : '');
    return {
      body: part(
        [
          path(dome, { fill: true, gap: { at: p(lip, rim), mode: 'meet' } }),
          line(p(L - fl - 0.25, rim), p(lip, rim), { signature: p(lip, rim) }),
        ],
        { origin: p(12, 4) },
      ),
      clapper: part(dot(p(12, V.clapper)), { origin: p(12, rim) }),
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
