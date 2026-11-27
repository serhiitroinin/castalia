import { circle, defineIcon, line, part, path, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { wiggle } from './_motion.ts';
import { ellipseD, hwUi } from './cube.ts';

/** The globe's centre (UI units). */
export const GLOBE_C: Vec = [12, 12];
/** Ring radius (centreline, UI units): circle-plus's ring, ink on the circle keyline. */
export const globeR = (ctx: Ctx): number => 10 - hwUi(ctx);
/** Meridian half-width, as a fraction of the ring radius. */
export const GLOBE = { meridian: 0.46 } as const;

/**
 * The globe's grid inside a ring of radius `R` at `c` (UI units): one meridian, a full ellipse through both poles,
 * and the equator, a chord ending on the ring.
 */
export function globeGrid({ p }: Ctx, c: Vec = GLOBE_C, R: number, options: { knock?: boolean } = {}): Element[] {
  const [x, y] = c;
  return [path(ellipseD({ p }, x, y, GLOBE.meridian * R, R), options), line(p(x - R, y), p(x + R, y), options)];
}

/**
 * The globe as drawn by globe.ts, at `c` with radius `R` (UI units): the ring (filled in solid) and its grid (cut
 * out of the disc in solid). The anchor for globe-off and globe-x.
 */
export function globeParts(ctx: Ctx, c: Vec = GLOBE_C, R: number = globeR(ctx)) {
  const { p, s, solid } = ctx;
  return {
    ring: part([circle(p(...c), s(R), { fill: true })], { origin: p(...c) }),
    grid: part(globeGrid(ctx, c, R, solid ? { knock: true } : {}), { origin: p(...c) }),
  };
}

/**
 * Globe: circle-plus's ring with one meridian (a full ellipse pole to pole) and the equator. Solid: filled disc,
 * grid cut out. Motion: the grid wiggles.
 */
export default defineIcon({
  id: 'globe',
  tier: 'standard',
  tags: ['world', 'earth', 'international', 'internet', 'language', 'planet', 'global'],
  category: 'maps',
  solid: true,
  parts: (ctx) => globeParts(ctx),
  motion: { recipes: [wiggle('grid')] },
});
