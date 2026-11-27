import { circle, defineIcon, part, path } from '@castalia/dsl';
import { strokeK, type P } from './cloud.ts';
import { RAY_ANGLES, sunFor } from './sun.ts';

/**
 * Sun-dim: sun's disc with each of its eight rays shrunk to a dot where the ray would start (two strokes off the
 * disc, the family ray rule); the low end of a brightness pair with sun. The dots are one path of zero-length
 * strokes (inside the detail budget). No solid.
 */
export default defineIcon({
  id: 'sun-dim',
  tier: 'standard',
  tags: ['brightness', 'dim', 'low brightness', 'darken', 'sun', 'display'],
  category: 'weather',
  solid: false,
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const { R } = sunFor(k);
    const d = R + 2 * k;
    const c: P = [12, 12];
    const rad = (a: number) => (a * Math.PI) / 180;
    const dots = RAY_ANGLES.map((a) => {
      const q = p(c[0] + d * Math.cos(rad(a)), c[1] + d * Math.sin(rad(a)));
      return `M${q[0]} ${q[1]}L${q[0]} ${q[1]}`;
    }).join('');
    return {
      disc: part([circle(p(...c), s(R))], { origin: p(...c) }),
      dots: part([path(dots)], { origin: p(...c) }),
    };
  },
});
