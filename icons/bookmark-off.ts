import { defineIcon, line, part, path, type Element } from '@castalia/dsl';
import { clearOf, CRUMB, dropScraps, offSlash } from './_cut.ts';
import { drawOn } from './_motion.ts';
import { bookmarkBody } from './bookmark-check.ts';

/**
 * Bookmark-off: the bookmark-* ribbon crossed by the `off` slash (the full TLBR diagonal 2.75→21.25, the line of
 * `badge('off')`, as every -off icon). The diagonal runs through the top-left corner and then alongside the right
 * tail, so cutting the ribbon all along it (bell-off) ate the tail and the ribbon stopped reading as a bookmark.
 * So it crosses both ways: at the top-left corner the slash lies over the ribbon, which is cut back the badge gap
 * there (top edge and left side stay long); toward the bottom right it passes under the ribbon (the candy-off gap),
 * cut back the badge gap where it meets the right side, crumbs dropped, so tail and notch stay
 * whole. Solid: the ribbon fills, the slash is drawn over it with a heavy (2×) knock.
 */
export default defineIcon({
  id: 'bookmark-off',
  tier: 'standard',
  tags: ['unsave', 'unbookmark', 'removed', 'disabled', 'slash', 'bookmark'],
  category: 'status',
  solid: true,
  parts: (ctx) => {
    const { grid, stroke, p, solid } = ctx;
    const a = grid.padding + stroke / 2;
    const ribbon = bookmarkBody(ctx, { fill: true });
    // The ribbon cut back around the slash's upper-left half only (its top-left corner).
    const cut = clearOf(ctx, [ribbon], [line([a, a], p(12, 12))]);
    // The slash cut back around what is left: only the lower-right crossing remains to clear.
    const pieces = dropScraps(ctx, clearOf(ctx, [offSlash(ctx)], cut), CRUMB);
    const origin = { origin: p(12, 12) };
    if (!solid) return { bookmark: part(cut, origin), off: part(pieces) };
    const knocks = pieces.map((el): Element => (el.kind === 'path' ? path(el.d, { knock: true, weight: 'heavy' }) : el));
    return { bookmark: part([ribbon], origin), off: part([...pieces, ...knocks]) };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
