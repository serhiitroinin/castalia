import { defineIcon, elementGeometry, geometry as G, line, part, path, type Element, type Vec } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { arrowBox } from './square-arrow-right.ts';

/** Extra air (UI units) between the slash's ends and the box, past the badge gap. */
const AIR = 1;

/**
 * Square-off: square.ts's box (3–21, reach 5), whole, with the `off` slash on the family's full diagonal (the line
 * of `badge('off')`, top left to bottom right, as eye-off and image-off) cut back clear of it, as folder-off does:
 * each end stops the badge gap plus `AIR` inside the outline. Cutting the box instead (as image-off) leaves two
 * brackets with a stroke through them. No solid.
 */
export default defineIcon({
  id: 'square-off',
  tier: 'lean',
  tags: ['disabled', 'unavailable', 'blocked', 'slash', 'off', 'square'],
  category: 'shapes',
  parts: (ctx) => {
    const { grid, stroke, p, s } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const gap = Math.max(grid.badge.gap, stroke);
    const box = { ...(arrowBox(ctx).elements[0] as Element), options: {} } as Element;
    const [outline] = elementGeometry(box, grid);
    const near = (q: Vec): boolean => G.nearestOnSubpath(outline!, q).distance < gap + stroke + s(AIR);
    const [full] = elementGeometry(line([a, a], [b, b]), grid);
    const kept = G.removeIntervals(full!, G.insideIntervals(full!, near)).filter((sp) => G.subpathLength(sp) >= s(2));
    return {
      box: part([box], { origin: p(12, 12) }),
      off: part(kept.map((sp) => path(G.subpathToD(sp)))),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
