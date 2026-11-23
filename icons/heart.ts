import { defineIcon, path } from '@castalia/dsl';

/**
 * Heart: two overlapping lobes (r 4.5) joined to a point by their tangent lines.
 * Hover beats; the `active` state crossfades to the solid heart.
 */
export default defineIcon({
  id: 'heart',
  tier: 'lean',
  tags: ['like', 'favourite', 'love', 'health'],
  category: 'social',
  solid: true,
  parts: ({ p, s }) => {
    const r = 4.5;
    const cy = 9.25;
    const tip: [number, number] = [12, 20.25];
    // Tangent from the tip to the left lobe (centre 7.75): the outer tangent point.
    const tangent = (cx: number, side: -1 | 1): [number, number] => {
      const dx = cx - tip[0];
      const dy = cy - tip[1];
      const d = Math.hypot(dx, dy);
      const a = Math.atan2(dy, dx) + side * Math.asin(r / d);
      const t = Math.sqrt(d * d - r * r);
      return [tip[0] + t * Math.cos(a), tip[1] + t * Math.sin(a)];
    };
    const left = tangent(7.75, -1);
    const right = tangent(16.25, 1);
    const notchY = cy - Math.sqrt(r * r - 4.25 * 4.25);
    const n = (v: number): string => String(s(v));
    const pt = ([x, y]: [number, number]): string => `${n(x)} ${n(y)}`;
    const d =
      `M${pt(tip)}L${pt(left)}` + `A${n(r)} ${n(r)} 0 1 1 ${pt([12, notchY])}` + `A${n(r)} ${n(r)} 0 1 1 ${pt(right)}Z`;
    return {
      heart: path(d, {
        fill: true,
        gap: { at: p(19.43, 6.07), mode: 'break' },
      }),
    };
  },
});
