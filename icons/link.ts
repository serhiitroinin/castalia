import { defineIcon, line, path } from '@castalia/dsl';
import { pop } from './_motion.ts';

/** Link: two hooks on a 45° axis joined by a bar that overlaps both. */
export default defineIcon({
  id: 'link',
  tier: 'lean',
  tags: ['url', 'chain', 'hyperlink', 'connect', 'attach'],
  category: 'actions',
  parts: ({ p, s }) => {
    const k = Math.SQRT1_2;
    const r = 3.75;
    const leg = 4;
    const n = (v: number): number => s(v);
    // u: along the axis (towards top-right); v: across it (towards bottom-right).
    const hook = (ex: number, ey: number, dir: 1 | -1): string => {
      const ux = k * dir;
      const uy = -k * dir;
      const vx = k;
      const vy = k;
      const a: [number, number] = [ex - vx * r - ux * leg, ey - vy * r - uy * leg];
      const b: [number, number] = [ex - vx * r, ey - vy * r];
      const c: [number, number] = [ex + vx * r, ey + vy * r];
      const d: [number, number] = [ex + vx * r - ux * leg, ey + vy * r - uy * leg];
      const sweep = dir === 1 ? 1 : 0;
      return `M${n(a[0])} ${n(a[1])}L${n(b[0])} ${n(b[1])}A${n(r)} ${n(r)} 0 0 ${sweep} ${n(c[0])} ${n(c[1])}L${n(d[0])} ${n(d[1])}`;
    };
    const bar = 4.5 * k;
    return {
      ends: [path(hook(16.5, 7.5, 1)), path(hook(7.5, 16.5, -1))],
      bar: line(p(12 - bar, 12 + bar), p(12 + bar, 12 - bar)),
    };
  },
  motion: { recipes: [pop(['ends', 'bar'], 'state', 'connect', 40)] },
});
