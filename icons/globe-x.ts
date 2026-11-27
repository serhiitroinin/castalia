import { circle, defineIcon, part, type Ctx, type Vec } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { notched } from './clock.ts';
import { GLOBE_C, globeGrid, globeR } from './globe.ts';
import { cutBack, mailBadgeGlyph, MAIL_BADGE_C } from './mail-open.ts';

/** A badged globe: the ring a unit smaller, moved up-left so its top and left ink stay on the keyline (badgedClock). */
export const BADGED_SHRINK = 1;
export const BADGED_GLOBE_C: Vec = [GLOBE_C[0] - BADGED_SHRINK, GLOBE_C[1] - BADGED_SHRINK];

/**
 * The globe with a corner modifier (`glyph`, bottom right), as clock's `badgedClock` and user-plus's `badgedUser`:
 * ring and grid cut back wherever they come within the badge gap (a stroke at 16) of the glyph's ink, stubs dropped
 * (mail-open's `cutBack`). Solid: the disc notched along the same clearance line, grid cut out, glyph in the notch.
 */
export function badgedGlobe(ctx: Ctx, glyph: ReturnType<typeof mailBadgeGlyph>, origin: Vec = MAIL_BADGE_C) {
  const { grid, stroke, p, s, solid } = ctx;
  const c = BADGED_GLOBE_C;
  const R = globeR(ctx) - BADGED_SHRINK;
  const gap = Math.max(grid.badge.gap, stroke);
  const badge = part([...glyph], { origin: p(...origin) });
  const o = { origin: p(...c) };
  if (solid) {
    return {
      ring: part([notched(ctx, circle(p(...c), s(R)), glyph, origin)], o),
      grid: part(cutBack(ctx, globeGrid(ctx, c, R, { knock: true }), glyph, gap), o),
      badge,
    };
  }
  return {
    ring: part(cutBack(ctx, [circle(p(...c), s(R))], glyph, gap), o),
    grid: part(cutBack(ctx, globeGrid(ctx, c, R), glyph, gap), o),
    badge,
  };
}

/**
 * Globe-x: globe.ts (a unit smaller, moved up-left) with mail-open's corner x, ring and grid cut back around it.
 * Solid: the disc notched round the x, grid cut out. Motion: the x draws on.
 */
export default defineIcon({
  id: 'globe-x',
  tier: 'standard',
  tags: ['offline', 'no connection', 'world', 'error', 'unavailable', 'internet'],
  category: 'maps',
  solid: true,
  parts: (ctx) => badgedGlobe(ctx, mailBadgeGlyph(ctx, 'x')),
  motion: { recipes: [drawOn(['badge'], 'state', 'error')] },
});
