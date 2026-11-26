import { defineIcon, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { pop } from './_motion.ts';
import { markedFile, placeOnSheet } from './file-check.ts';
import { softStar } from './shield-star.ts';
import { STAR_R } from './star.ts';

/** shield-star's soft star (star.ts's shape at mark size) on `c`, at scale `f` of star.ts's radius 10.5. */
function star(ctx: Ctx, c: Vec, f: number): Element[] {
  return [softStar(ctx, c, STAR_R * f)];
}

/**
 * File-star: the sheet with shield-star's soft star (star.ts's shape, points at the smallest reach) under the
 * fold, up to radius 5.25, shrunk to the room; left of the fold it may rise. At 16 its points go sharp (as
 * shield-star) so the small star stays a star. No solid. Motion: the star pops.
 */
export default defineIcon({
  id: 'file-star',
  tier: 'standard',
  tags: ['document', 'favourite', 'starred', 'featured', 'rating', 'important'],
  category: 'files',
  parts: (ctx) => {
    const { c, f } = placeOnSheet(ctx, (q, g) => star(ctx, q, g), { hi: 0.5, lo: 0.25, enough: 0.45, top: 10, left: 10 });
    return markedFile(ctx, star(ctx, c, f), c);
  },
  motion: { recipes: [pop(['mark'], 'state', 'star')] },
});
