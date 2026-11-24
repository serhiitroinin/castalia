import { amplitudes, defineIcon, motionCharacters, path } from '@castalia/dsl';

const { precise, playful } = motionCharacters;

/**
 * Heart: two full lobes (r 4.75) whose centres sit 7 apart, so they cross in a V notch about 1.6
 * deep. That still reads at 16px, where r 5 flattened the top. The outer edges stay on the
 * 3.75/20.25 pixel lines. The lobe centres drop to y 9 and the tip rises to 19.5, so the taper is
 * shorter, the lobes look rounder, and the mark sits on the optical centre. Tangent lines join the
 * lobes to the house point: one sharp, mitred tip that keeps its weight at 16px.
 * Hover: `beat` (precise) or `pop` (playful). The `like` state pairs with the solid heart.
 */
const V = { r: 4.75, half: 3.5, cy: 9, tip: 19.5 } as const;

export default defineIcon({
  id: 'heart',
  tier: 'lean',
  tags: ['like', 'favourite', 'love', 'health'],
  category: 'social',
  solid: true,
  parts: ({ p, s }) => {
    const { r, half, cy } = V;
    const tip: [number, number] = [12, V.tip];
    // Tangent from the tip to a lobe: the outer tangent point.
    const tangent = (cx: number, side: -1 | 1): [number, number] => {
      const dx = cx - tip[0];
      const dy = cy - tip[1];
      const d = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx) + side * Math.asin(r / d);
      const t = Math.sqrt(d * d - r * r);
      return [tip[0] + t * Math.cos(a), tip[1] + t * Math.sin(a)];
    };
    const left = tangent(12 - half, -1);
    const right = tangent(12 + half, 1);
    const notchY = cy - Math.sqrt(r * r - half * half);
    const n = (v: number): string => String(s(v));
    const pt = ([x, y]: [number, number]): string => `${n(x)} ${n(y)}`;
    const d =
      `M${pt(tip)}L${pt(left)}` + `A${n(r)} ${n(r)} 0 1 1 ${pt([12, notchY])}` + `A${n(r)} ${n(r)} 0 1 1 ${pt(right)}Z`;
    return {
      heart: path(d, {
        fill: true,
        // Signature on the point, not the notch between the lobes.
        signature: p(...tip),
      }),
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
