import { defineIcon, elementGeometry, geometry as G, line, part, path, type Vec } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { bookmarkBody } from './bookmark-check.ts';
import { clearOf } from './camera.ts';

/**
 * Bookmark-off: the bookmark-* ribbon crossed by the `off` slash (the line of `badge('off')`, top left
 * to bottom right). The diagonal runs through the top-left corner and then alongside the right tail, so
 * cutting the ribbon all the way (as camera-off does) would eat the tail. Instead it is cut both ways
 * without stubs: at the top-left corner the slash lies over the ribbon, which is cut back by the badge
 * gap (`clearOf`; the top edge and left side stay long); at the bottom right the slash passes under the
 * ribbon and is cut back (repeat-off), ending the badge gap short of the notch, so the tail stays whole.
 * Solid: the ribbon fills, the slash is drawn over it with a heavy (2×) knock, as on camera-off.
 */
export default defineIcon({
  id: 'bookmark-off',
  tier: 'standard',
  tags: ['unsave', 'unbookmark', 'removed', 'disabled', 'slash', 'bookmark'],
  category: 'status',
  solid: true,
  parts: (ctx) => {
    const { grid, stroke, solid, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const body = bookmarkBody(ctx, { fill: true });
    const [outline] = elementGeometry(body, grid);
    const gap = grid.badge.gap;
    const near = (q: Vec): boolean => q[0] > p(12, 12)[0] && G.nearestOnSubpath(outline!, q).distance < gap + stroke;
    // The slash up to where it first comes within the gap of the ribbon on its lower-right half.
    const [full] = elementGeometry(line([a, a], [b, b]), grid);
    const cut = G.insideIntervals(full!, near);
    const end = cut.length ? cut[0]![0] : G.subpathLength(full!);
    const e = G.subpathPointAt(full!, end);
    const slash = line([a, a], e);
    if (solid) {
      return {
        bookmark: part([body], { origin: p(12, 12) }),
        off: part([slash, line([a, a], e, { knock: true, weight: 'heavy' })]),
      };
    }
    return {
      // Only the corner crossing cuts the ribbon; the end stays the gap clear of it by construction.
      bookmark: part(clearOf(ctx, [body], [line([a, a], p(12, 12))]), { origin: p(12, 12) }),
      off: part([path(`M${a} ${a}L${e[0]} ${e[1]}`)]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
