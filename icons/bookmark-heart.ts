import { defineIcon, geometry as G, parsePath, part, path } from '@castalia/dsl';
import { bookmarkBody, MARK_C, markArmFor } from './bookmark-check.ts';

/** `heart`'s 20-and-up outline (heart.ts doesn't export it); its box is 3–21 × 4.25–20.35. */
const HEART = 'M12 6.8C11 5.1 9.5 4.25 7.9 4.25C5.2 4.25 3 6.5 3 9.25c0 5 6 9.2 9 11.1c3-1.9 9-6.1 9-11.1c0-2.75-2.2-5-4.9-5c-1.6 0-3.1.85-4.1 2.55Z';
const HEART_C = [12, 12.3] as const;

/**
 * Bookmark-heart: the `bookmark` ribbon holding a small `heart`, as wide as the bookmark-plus mark
 * (2 × arm + a little, since the lobes read smaller than straight arms) and centred in the upper part.
 * At 16 the stroke closes the heart into a solid little heart. No solid.
 */
export default defineIcon({
  id: 'bookmark-heart',
  tier: 'standard',
  tags: ['favourite', 'love', 'like', 'saved', 'wishlist', 'bookmark'],
  category: 'status',
  parts: (ctx) => {
    const { p } = ctx;
    const k = (2.2 * markArmFor(ctx)) / 18;
    const sps = parsePath(HEART).map((sp) =>
      G.mapSubpath(sp, ([x, y]) => p(MARK_C[0] + (x - HEART_C[0]) * k, MARK_C[1] + (y - HEART_C[1]) * k)),
    );
    return {
      bookmark: part([bookmarkBody(ctx)], { origin: p(12, 12) }),
      mark: part([path(G.subpathsToD(sps))], { origin: p(...MARK_C) }),
    };
  },
});
