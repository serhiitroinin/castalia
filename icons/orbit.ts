import { circle, defineIcon, dot, part, path, transformPath, type Ctx, type Vec } from '@castalia/dsl';
import { orbitD } from './atom.ts';

/** Stroke in UI units (2.25 at 16, 1.8 at 20, 1.5 at 24). */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * One orbit (UI units, centrelines): an ellipse `rx` × `ry` tilted `tilt`° (rising to the right) round a planet of
 * radius `planet`, and a moon riding the ellipse at parametric angle `at` (front, lower right), the orbit cut back a
 * stroke either side of it. At 16 the planet is a solid disc, so the orbit's waist keeps a stroke of air from it.
 */
const ORBIT = {
  ui: { rx: 9.75, ry: 4.75, planet: 2.5, moon: 1.75 },
  ui16: { rx: 9.5, ry: 5, planet: 2, moon: 2 },
  tilt: -38,
  at: 60,
} as const;

/**
 * Orbit: a planet ring at the centre, one tilted elliptical orbit round it and a moon on the orbit at the lower right.
 * One orbit and a hollow planet, so it does not read as atom. No solid.
 */
export default defineIcon({
  id: 'orbit',
  tier: 'standard',
  tags: ['planet', 'satellite', 'space', 'astronomy', 'moon', 'revolve'],
  category: 'science',
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const small = k > 2;
    const { rx, ry, planet, moon } = small ? ORBIT.ui16 : ORBIT.ui;
    const c: Vec = [12, 12];
    // Parametric angle either side of the moon where the orbit stops: moon ink + a stroke of air, along the ellipse.
    const a = (ORBIT.at * Math.PI) / 180;
    const speed = Math.hypot(rx * Math.sin(a), ry * Math.cos(a));
    const gap = (((moon + k * 1.5) / speed) * 180) / Math.PI;
    const t = (rad: number): Vec => {
      const x = rx * Math.cos(rad), y = ry * Math.sin(rad);
      const r = (ORBIT.tilt * Math.PI) / 180;
      return [c[0] + x * Math.cos(r) - y * Math.sin(r), c[1] + x * Math.sin(r) + y * Math.cos(r)];
    };
    return {
      orbit: part([path(transformPath(orbitD(c, rx, ry, ORBIT.tilt, ORBIT.at + gap, ORBIT.at + 360 - gap), { scale: s(1) }))], {
        origin: p(...c),
      }),
      planet: part([small ? dot(p(...c), s(planet)) : circle(p(...c), s(planet))]),
      moon: part([dot(p(...t(a)), s(moon))]),
    };
  },
});
