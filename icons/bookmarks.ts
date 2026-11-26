import { defineIcon, elementGeometry, geometry as G, part, type Ctx, type Vec } from '@castalia/dsl';
import { BOOKMARK, bookmarkBody } from './bookmark-check.ts';
import { insideOf, trim } from './image.ts';

/** Both ribbons are bookmark-check's body at 0.8 (11.2 × 14.8); the back one sits 5 right and 3.75 up. */
const K = 0.8;
const FRONT: Vec = [3.9, 6.45];
const BACK: Vec = [FRONT[0] + 5, FRONT[1] - 3.7];

/** A context whose `p` places the bookmark body at `at`, scaled by K. Reaches stay on the ladder. */
const placed = (ctx: Ctx, at: Vec): Ctx => ({
  ...ctx,
  p: (x: number, y: number) => ctx.p(at[0] + (x - BOOKMARK.l) * K, at[1] + (y - BOOKMARK.t) * K),
});

/**
 * Bookmarks: two `bookmark` ribbons, one in front of the other. The front one is whole; the back one
 * shows only where it clears the front by a stroke of ink (its top-right corner, right side and tail),
 * as copy and images trim their back sheets. Solid: the front ribbon fills; the back stays a line.
 */
export default defineIcon({
  id: 'bookmarks',
  tier: 'standard',
  tags: ['saved', 'collection', 'reading list', 'favourites', 'library', 'ribbons'],
  category: 'files',
  solid: true,
  parts: (ctx) => {
    const { stroke, grid } = ctx;
    const front = bookmarkBody(placed(ctx, FRONT), { fill: true });
    const sp = elementGeometry(front, grid)[0]!;
    const inFront = insideOf(sp);
    const clear = stroke + Math.max(grid.badge.gap, stroke);
    const hidden = (q: Vec): boolean => inFront(q) || G.nearestOnSubpath(sp, q).distance < clear;
    return {
      back: part(trim(ctx, bookmarkBody(placed(ctx, BACK)), hidden)),
      front: part([front]),
    };
  },
});
