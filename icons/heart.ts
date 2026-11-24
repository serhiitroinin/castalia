import { amplitudes, defineIcon, motionCharacters, path } from '@castalia/dsl';

const { precise, playful } = motionCharacters;

/**
 * Heart: two full lobes (r 4.5) whose centres sit 7.5 apart, so they cross in a V notch 2 deep:
 * deep enough to stay a clear cleft at 16px (a 1.6 notch went faint). The outer edges stay on the
 * 3.75/20.25 pixel lines, so the heart fills the square keyline across; the lobe tops sit on the
 * 3.75 row (centres at y 8.25) and the tip drops to the 20.25 row, so it also fills the box top to
 * bottom and reads as big as its peers. The flanks leave each lobe a little below the straight
 * tangent (drop 0.15 rad) and reach the tip along that tangent, so the lower body stays full
 * instead of narrowing straight off the shoulders. The tip is the house point: one sharp, mitred tip.
 * Hover: `beat` (precise) or `pop` (playful). The `like` state pairs with the solid heart.
 */
const V = { r: 4.5, half: 3.75, cy: 8.25, tip: 20.25, drop: 0.15, hand: 2.5, lead: 4 } as const;

export default defineIcon({
  id: 'heart',
  tier: 'lean',
  tags: ['like', 'favourite', 'love', 'health'],
  category: 'social',
  solid: true,
  parts: ({ p, s }) => {
    const { r, half, cy } = V;
    const tip: [number, number] = [12, V.tip];
    // Tangent from the tip to a lobe: the outer tangent point, as an angle on the lobe.
    const tangentAngle = (cx: number, side: -1 | 1): number => {
      const dx = cx - tip[0];
      const dy = cy - tip[1];
      const d = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx) + side * Math.asin(r / d);
      const t = Math.sqrt(d * d - r * r);
      const [tx, ty] = [tip[0] + t * Math.cos(a), tip[1] + t * Math.sin(a)];
      return Math.atan2(ty - cy, tx - cx);
    };
    // The flanks leave the lobes lower than the straight tangent would (by `drop` radians) and
    // reach the tip along the original tangent: a full, slightly convex lower body.
    const { drop, hand, lead } = V;
    const lc = 12 - half;
    const rc = 12 + half;
    const la = tangentAngle(lc, -1) - drop;
    const ra = tangentAngle(rc, 1) + drop;
    const left: [number, number] = [lc + r * Math.cos(la), cy + r * Math.sin(la)];
    const right: [number, number] = [rc + r * Math.cos(ra), cy + r * Math.sin(ra)];
    // Direction of travel round each lobe (clockwise on screen) at the flank's end.
    const lt: [number, number] = [-Math.sin(la), Math.cos(la)];
    const rt: [number, number] = [-Math.sin(ra), Math.cos(ra)];
    const unit = ([x, y]: [number, number]): [number, number] => {
      const d = Math.hypot(x - tip[0], y - tip[1]);
      return [(x - tip[0]) / d, (y - tip[1]) / d];
    };
    const ul = unit([lc + r * Math.cos(la + drop), cy + r * Math.sin(la + drop)]);
    const ur = unit([rc + r * Math.cos(ra - drop), cy + r * Math.sin(ra - drop)]);
    const notchY = cy - Math.sqrt(r * r - half * half);
    const n = (v: number): string => String(s(v));
    const pt = ([x, y]: [number, number]): string => `${n(x)} ${n(y)}`;
    const d =
      `M${pt(tip)}C${pt([tip[0] + lead * ul[0], tip[1] + lead * ul[1]])} ` +
      `${pt([left[0] - hand * lt[0], left[1] - hand * lt[1]])} ${pt(left)}` +
      `A${n(r)} ${n(r)} 0 1 1 ${pt([12, notchY])}` +
      `A${n(r)} ${n(r)} 0 1 1 ${pt(right)}` +
      `C${pt([right[0] + hand * rt[0], right[1] + hand * rt[1]])} ` +
      `${pt([tip[0] + lead * ur[0], tip[1] + lead * ur[1]])} ${pt(tip)}Z`;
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
