import { defineIcon, elementGeometry, geometry as G, line, part, path, type Vec } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { folderBody } from './folder-check.ts';

/**
 * Folder-off: folder-check's folder (no flap or label), whole, with the `off` slash (the line of
 * `badge('off')`, top left to bottom right) cut back around it. The diagonal grazes the tab's top edge, so
 * cutting the folder around the slash (as copy-off does) would take the whole tab and leave the step as a
 * stub. Instead the slash passes under the outline at both ends: it is cut the badge gap (a stroke at 16) clear of the
 * outline, and the scraps left outside (shorter than 2 units, at the tab corner and the bottom-right
 * corner) are dropped, so the slash runs across the body from just under the tab to just short of the
 * bottom-right corner. No solid.
 */
export default defineIcon({
  id: 'folder-off',
  tier: 'standard',
  tags: ['directory', 'disabled', 'unavailable', 'blocked', 'slash', 'off'],
  category: 'files',
  parts: (ctx) => {
    const { grid, stroke, p, s } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const gap = Math.max(grid.badge.gap, stroke);
    const body = folderBody(ctx);
    const [outline] = elementGeometry(body, grid);
    const near = (q: Vec): boolean => G.nearestOnSubpath(outline!, q).distance < gap + stroke;
    const [full] = elementGeometry(line([a, a], [b, b]), grid);
    const kept = G.removeIntervals(full!, G.insideIntervals(full!, near)).filter((sp) => G.subpathLength(sp) >= s(2));
    return {
      folder: part([body], { origin: p(12, 12) }),
      off: part(kept.map((sp) => path(G.subpathToD(sp)))),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
