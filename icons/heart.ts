import { amplitudes, defineIcon, motionCharacters, path } from '@castalia/dsl';

const { precise, playful } = motionCharacters;

/**
 * Heart: two lobes (r 4.625) whose centres sit almost a diameter apart, so they barely overlap and
 * the notch between them dips deep; tangent lines join them to a point.
 * Hover: `beat` (precise) or `pop` (playful). The `like` state pairs with the solid heart.
 */
export default defineIcon({
  id: 'heart',
  tier: 'lean',
  tags: ['like', 'favourite', 'love', 'health'],
  category: 'social',
  solid: true,
  parts: ({ p, s }) => {
    const r = 4.625;
    const half = 4.5;
    const cy = 9;
    const tip: [number, number] = [12, 20.5];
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
        gap: { at: p(19.43, 6.07), mode: 'break' },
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
