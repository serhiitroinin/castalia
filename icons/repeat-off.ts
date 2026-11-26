import { defineIcon, elementGeometry, geometry as G, line, part, path, type Element, type Vec } from '@castalia/dsl';
import { loopParts } from './repeat.ts';

/** Clearance between the loop and the slash where the slash passes under it (a third of the badge gap). */
const GAP = 0.5;

/**
 * Repeat off: the loop of `repeat` left whole, crossed by the `off` slash (full diagonal, same line as
 * `badge('off')`). The diagonal runs through both squircle corners, so the badge knockout would cut
 * the loop into corner brackets; here the slash passes under the loop instead and is cut back around
 * it, leaving a tip outside each corner and a run across the middle. No solid.
 */
export default defineIcon({
  id: 'repeat-off',
  tier: 'lean',
  glyph: true,
  tags: ['loop', 'off', 'disabled', 'no repeat', 'music', 'playback'],
  category: 'arrows',
  parts: (ctx) => {
    const { grid, stroke } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const loop = loopParts(ctx);
    const loopSps = [loop.upper, loop.lower].flatMap((pt) => elementGeometry(pt.elements[0] as Element, grid));
    const near = (q: Vec): boolean => loopSps.some((sp) => G.nearestOnSubpath(sp, q).distance < GAP + stroke);
    const slash = elementGeometry(line([a, a], [b, b]), grid).flatMap((sp) => {
      const iv = G.insideIntervals(sp, near);
      return iv.length ? G.removeIntervals(sp, iv) : [sp];
    });
    return { ...loop, slash: part([path(G.subpathsToD(slash))]) };
  },
});
