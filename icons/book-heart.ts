import { defineIcon, geometry as G, parsePath, part, path } from '@castalia/dsl';
import { bookOutline, coverCentre } from './book.ts';
import { coverMarkArm } from './book-plus.ts';
import { HEART } from './heart-plus.ts';

/** Centre of heart-plus's HEART outline (box 3–21 × 4.25–20.35). */
const HEART_C = [12, 12.3] as const;

/**
 * Book-heart: the `book` with heart-plus's heart centred on the cover, as wide as the book-plus mark plus a
 * little (2.2 × arm, as bookmark-heart: lobes read smaller than straight arms). At 16 the spine gives way
 * and the stroke closes the heart into a small solid heart. No solid.
 */
export default defineIcon({
  id: 'book-heart',
  tier: 'standard',
  tags: ['book', 'favourite', 'love', 'like', 'reading', 'wishlist'],
  category: 'files',
  parts: (ctx) => {
    const { p } = ctx;
    const k = (2.2 * coverMarkArm(ctx)) / 18;
    const [cx, cy] = coverCentre(ctx);
    const sps = parsePath(HEART).map((sp) =>
      G.mapSubpath(sp, ([x, y]) => p(cx + (x - HEART_C[0]) * k, cy + (y - HEART_C[1]) * k)),
    );
    return {
      book: part(bookOutline(ctx), { origin: p(12, 12) }),
      mark: part([path(G.subpathsToD(sps))], { origin: p(cx, cy) }),
    };
  },
});
