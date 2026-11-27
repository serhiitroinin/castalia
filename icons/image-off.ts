import { defineIcon, part, type Vec } from '@castalia/dsl';
import { cutSlash, offSlash } from './_cut.ts';
import { drawOn } from './_motion.ts';
import { frameRect, ridge, splitFill, sun, trim } from './image.ts';

/**
 * image crossed by the `off` slash (full diagonal, top left to bottom right, the line of
 * `badge('off')`). Frame and ridge are cut back around the slash by the badge gap (1.5, or a stroke
 * where that is wider). The sun sits on the diagonal: it stays whole and the slash is cut back
 * round it with the badge gap, as eye-off's iris; at 16 (a disc) it goes. Solid: the frame fills as two pieces either side of the slash, with
 * the same gap, so the silhouette matches the outline; the sun is a hole the slash crosses.
 */
export default defineIcon({
  id: 'image-off',
  tier: 'standard',
  tags: ['no image', 'photo off', 'picture', 'hidden', 'broken', 'unavailable'],
  category: 'media',
  solid: true,
  parts: (ctx) => {
    const { grid, stroke, solid, s } = ctx;
    const slash = offSlash(ctx);
    const gap = Math.max(grid.badge.gap, stroke);
    const off = (q: Vec): number => Math.abs(q[0] - q[1]) / Math.SQRT2;
    const near = (q: Vec): boolean => off(q) < gap + stroke + s(0.5);
    // Solid: the knocked ridge stops a stroke short of the fill's cut edge, so it doesn't notch it.
    const ridgeNear = (q: Vec): boolean => off(q) < gap + stroke + s(0.5) + (solid ? 2 * stroke : 0);
    const ridgeEls = ridge(ctx).flatMap((el) => trim(ctx, el, ridgeNear, { knock: true }));
    // The sun stays whole and the slash is cut back round it with the badge gap (eye-off's iris, candy-off);
    // at 16 it is a disc and goes.
    const sunEls = stroke / s(1) > 2 ? [] : [sun(ctx)];
    return {
      frame: part(solid ? splitFill(ctx, near) : trim(ctx, frameRect(ctx, false), near)),
      ridge: part(ridgeEls),
      ...(sunEls.length ? { sun: part(sunEls) } : {}),
      off: part(solid || !sunEls.length ? [slash] : cutSlash(ctx, sunEls)),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'hide')] },
});
