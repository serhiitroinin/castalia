import { defineIcon, geometry as G, part, path, type Ctx } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { is16, wifiDot, wifiGeom, wifiWave } from './wifi.ts';

/**
 * Wave `i` of the wifi mark ghosted: `n` round dots (zero-length strokes, one path) along its centreline,
 * the first and last on the wave's own ends, the rest evenly between.
 */
function ghostWave(ctx: Ctx, i: 1 | 2, n: number): string {
  const { c, radii, span } = wifiGeom(ctx);
  const r = ctx.s(radii[i]);
  const C = ctx.p(...c);
  let d = '';
  for (let k = 0; k < n; k++) {
    const t = ((270 - span + (2 * span * k) / (n - 1)) * Math.PI) / 180;
    const q = `${G.fmt(C[0] + r * Math.cos(t))} ${G.fmt(C[1] + r * Math.sin(t))}`;
    d += `M${q}L${q}`;
  }
  return d;
}

/**
 * Wifi-low: the wifi mark with only the dot and the inner wave drawn solid, both exactly where wifi draws
 * them; the middle and outer waves are left as dotted traces in their places (the set has no second tone),
 * so the lit level stands out against the levels that are missing. From 20 the traces are sparse (three
 * and four dots), plainly empty slots. At 16 they run denser (five and seven): there the unsnapped dots blur
 * into a grey arc, the nearest a single-ink icon gets to a dimmed bar, and they keep the icon's weight up.
 * No solid. Motion: the inner wave pops.
 */
export default defineIcon({
  id: 'wifi-low',
  tier: 'standard',
  tags: ['wireless', 'weak signal', 'poor connection', 'network', 'signal strength', 'internet'],
  category: 'devices',
  parts: (ctx) => {
    const o = ctx.p(...wifiGeom(ctx).c);
    const [n1, n2] = is16(ctx) ? [5, 7] : [3, 4];
    return {
      dot: part([wifiDot(ctx)], { origin: o }),
      'wave-inner': part([wifiWave(ctx, 0)], { origin: o }),
      ghost: part([path(ghostWave(ctx, 1, n1) + ghostWave(ctx, 2, n2))], { origin: o }),
    };
  },
  motion: { recipes: [pop(['wave-inner'], 'state', 'weaker')] },
});
