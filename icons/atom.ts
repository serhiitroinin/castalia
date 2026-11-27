import { defineIcon, dot, part, path, transformPath, type Ctx, type Vec } from '@castalia/dsl';
import { turn } from './_motion.ts';
import { ellipseArc } from './cube.ts';

/** Stroke in UI units (2.25 at 16, 1.8 at 20, 1.5 at 24). */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

const unitP = { p: (x: number, y: number): Vec => [x, y] };

/**
 * Path data (UI units) for an ellipse at `c`, radii `rx` / `ry`, turned `rot` degrees clockwise, from parametric
 * angle `t0` to `t1` (degrees, 0 = the end of the long axis). The whole ellipse when the angles are left out.
 * Shared by atom and orbit.
 */
export function orbitD(c: Vec, rx: number, ry: number, rot: number, t0 = -90, t1 = 270): string {
  const d = ellipseArc(unitP, c[0], c[1], rx, ry, t0, t1) + (t1 - t0 >= 360 ? 'Z' : '');
  return transformPath(d, { rotate: rot, about: [c[0], c[1]] });
}

/**
 * Three orbits (ellipses) 60° apart round a nucleus. The long radius puts the ink on the circle keyline; the short
 * radius keeps a stroke of air between the nucleus and each orbit's waist: 4 with a nucleus dot of r 1.5 from 20,
 * 4.5 with r 1.125 at 16.
 */
const ATOM = { ui: { ry: 4, nucleus: 1.5 }, ui16: { ry: 4.5, nucleus: 1.125 } } as const;

/**
 * Atom: a nucleus and three elliptical electron orbits at 0°, 60° and 120°. Solid: the same drawing (a selected atom
 * keeps its open orbits; there is no container to fill), with a nucleus a little heavier. Motion: the orbits turn one
 * sixth of a turn, landing on the rest pose.
 */
export default defineIcon({
  id: 'atom',
  tier: 'rich',
  tags: ['nucleus', 'electron', 'physics', 'science', 'atomic', 'nuclear'],
  category: 'science',
  solid: true,
  parts: (ctx) => {
    const { p, s, solid } = ctx;
    const k = strokeK(ctx);
    const { ry, nucleus } = k > 2 ? ATOM.ui16 : ATOM.ui;
    const rx = 10 - k / 2;
    const orbits = [0, 60, 120].map((rot) => path(transformPath(orbitD([12, 12], rx, ry, rot), { scale: s(1) })));
    return {
      orbits: part(orbits, { origin: p(12, 12) }),
      nucleus: part([dot(p(12, 12), s(solid && k <= 2 ? nucleus + 0.25 : nucleus))], { origin: p(12, 12) }),
    };
  },
  motion: { recipes: [turn('orbits', 60, 'loop', 'spin')] },
});
