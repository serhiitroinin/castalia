import { circle, defineIcon, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { turn } from './_motion.ts';
import { clearOf } from './camera.ts';
import { strokeK, type P } from './cloud.ts';

/** Eight rays, 45° apart (0° east, clockwise on screen). */
export const RAY_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315] as const;

/** A sun's size (UI units): the disc's radius and the length of each ray. */
export interface SunSize {
  readonly R: number;
  readonly len: number;
}

/**
 * The rays of a sun at `c` (UI units), one path per ray. The family rule, shared with sunrise and cloud-sun: a
 * ray starts two strokes (centre to centre) off the disc, so a stroke of ink stays clear between them.
 */
export function sunRays(ctx: Ctx, c: P, { R, len }: SunSize, angles: readonly number[] = RAY_ANGLES): Element[] {
  const k = strokeK(ctx);
  const r1 = R + 2 * k;
  const rad = (d: number) => (d * Math.PI) / 180;
  const at = (a: number, d: number) => `${c[0] + d * Math.cos(rad(a))} ${c[1] + d * Math.sin(rad(a))}`;
  return angles.map((a) => path(transformPath(`M${at(a, r1)}L${at(a, r1 + len)}`, { scale: ctx.s(1) })));
}

/** Several ray paths as one path (one element, inside the detail budget), as sunrise draws them. */
export function joinRays(rays: readonly Element[]): Element[] {
  const d = rays.map((el) => (el.kind === 'path' ? el.d : '')).join('');
  return d ? [path(d)] : [];
}

/**
 * The full sun per stroke `k` (UI units): the outer ray ends on the 20 circle keyline (ink 10 from the centre).
 * 24: disc 4.5, rays 7.5–9.25; 20: 4.25, 7.85–9.1; 16: 3.75, 8.25–9 (the disc shrinks so the rays keep their
 * stroke of clearance and a visible length).
 */
export const sunFor = (k: number): SunSize =>
  k > 2 ? { R: 3.75, len: 0.75 } : k > 1.6 ? { R: 4.25, len: 1.25 } : { R: 4.5, len: 1.75 };

/**
 * A sun partly behind `guard` strokes (thermometer-sun, sun-moon): the disc cut back a stroke of ink clear of
 * them, rays that would come within that gap dropped whole (as cloud-sun drops rays behind its cloud).
 */
export function sunBehind(ctx: Ctx, c: P, size: SunSize, guard: readonly Element[], angles: readonly number[] = RAY_ANGLES) {
  const { p, s, stroke } = ctx;
  const disc = clearOf(ctx, [circle(p(...c), s(size.R))], guard, stroke);
  const rays = sunRays(ctx, c, size, angles).filter((r) => clearOf(ctx, [r], guard, stroke)[0] === r);
  return part([...disc, ...joinRays(rays)], { origin: p(...c) });
}

/**
 * Sun: a round disc and eight short rays on the 45° grid, each starting two strokes off the disc (sunrise's and
 * cloud-sun's rule), their ends on the circle keyline. The anchor for every sun-* icon. Solid: the disc fills,
 * the rays stay lines. Motion: the rays turn an eighth on a state change (light / dark toggle).
 */
export default defineIcon({
  id: 'sun',
  tier: 'standard',
  tags: ['weather', 'sunny', 'day', 'light mode', 'brightness', 'clear'],
  category: 'weather',
  solid: true,
  parts: (ctx) => {
    const size = sunFor(strokeK(ctx));
    const c: P = [12, 12];
    return {
      disc: part([circle(ctx.p(...c), ctx.s(size.R), { fill: true })], { origin: ctx.p(...c) }),
      rays: part(joinRays(sunRays(ctx, c, size)), { origin: ctx.p(...c) }),
    };
  },
  motion: { recipes: [turn('rays', 45, 'state', 'spin')] },
});
