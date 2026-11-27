import { arc, defineIcon, line, part, path, transformPath, type Ctx } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { arrowBetween } from './arrow-up.ts';

/** Horizon (UI units): y 19.5, x 2.75–21.25 (the 20-wide keyline in ink). The sun's centre sits on it. */
export const HORIZON = { y: 19.5, l: 2.75, r: 21.25 } as const;
/** Arrow column: x 12, the head end at y 3. */
const ARROW_TOP = 3;
/** Rays leave the sun at these angles (0° east, clockwise on screen): two low on each side. */
const RAYS = [200, 237.5, 302.5, 340] as const;

/**
 * Per stroke `k` (UI units): the sun's radius, where the rays start and end (each ray keeps a stroke of ink
 * clear of the disc), and the arrow's wings. 24: sun 5, rays 8–9.5; 20: 4.75, 8.5–9.75; 16: 4.5, 9–10, the
 * inner rays dropped (they would touch the arrow's tail).
 */
function sunFor(k: number) {
  if (k > 2) return { R: 4.5, r1: 9, r2: 10, wing: 2.75, rays: [RAYS[0], RAYS[3]] };
  if (k > 1.6) return { R: 4.75, r1: 8.5, r2: 9.75, wing: 3, rays: RAYS };
  return { R: 5, r1: 8, r2: 9.5, wing: 3, rays: RAYS };
}

/**
 * Half a sun on the horizon with a vertical arrow over it, shared by sunrise and sunset: the disc's top half
 * (closed along the horizon, filled in solid), the horizon line, short rays, and arrow-up's arrow on the
 * centre line between y 3 and a stroke of ink above the sun. Both directions span the same run, so the pair
 * mirror.
 */
export function horizonSun(ctx: Ctx, dir: 'up' | 'down') {
  const { p, s, stroke } = ctx;
  const k = stroke / s(1);
  const { R, r1, r2, wing, rays } = sunFor(k);
  const { y, l, r } = HORIZON;
  const low = y - R - 2 * k - 0.25;
  const rad = (d: number) => (d * Math.PI) / 180;
  const at = (a: number, d: number) => `${12 + d * Math.cos(rad(a))} ${y + d * Math.sin(rad(a))}`;
  // All rays as one path (one element, inside the standard detail budget).
  const rayPath = path(transformPath(rays.map((a) => `M${at(a, r1)}L${at(a, r2)}`).join(''), { scale: s(1) }));
  const disc = ctx.solid
    ? path(`M${p(12 - R, y).join(' ')}A${s(R)} ${s(R)} 0 0 1 ${p(12 + R, y).join(' ')}Z`, { fill: true })
    : arc(p(12, y), s(R), 180, 360);
  const arrow = dir === 'up' ? arrowBetween(ctx, [12, low], [12, ARROW_TOP], wing) : arrowBetween(ctx, [12, ARROW_TOP], [12, low], wing);
  return {
    sun: part([disc, rayPath], { origin: p(12, y) }),
    horizon: part([line(p(l, y), p(r, y))]),
    arrow: part(arrow),
  };
}

/**
 * Sunrise: half a sun on the horizon with an up arrow over it. Solid: the half disc fills; horizon, rays and
 * arrow stay lines. Motion: the arrow nudges up.
 */
export default defineIcon({
  id: 'sunrise',
  tier: 'standard',
  tags: ['dawn', 'morning', 'sun', 'horizon', 'daybreak', 'weather'],
  category: 'time',
  solid: true,
  parts: (ctx) => horizonSun(ctx, 'up'),
  motion: { recipes: [nudge('arrow', [0, -1])] },
});
