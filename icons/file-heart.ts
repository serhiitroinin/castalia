import { defineIcon, geometry as G, parsePath, path, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { markedFile, placeOnSheet } from './file-check.ts';
import { HEART } from './heart-plus.ts';

/** Centre of heart-plus's HEART outline (box 3–21 × 4.25–20.35), as folder-heart. */
const HEART_C: Vec = [12, 12.3];

/** heart-plus's heart centred on `c`, at scale `f` of its 18 width. */
function heart({ p }: Ctx, c: Vec, f: number): Element[] {
  const sps = parsePath(HEART).map((sp) => G.mapSubpath(sp, ([x, y]) => p(c[0] + (x - HEART_C[0]) * f, c[1] + (y - HEART_C[1]) * f)));
  return [path(G.subpathsToD(sps))];
}

/**
 * File-heart: the sheet with heart-plus's heart under the fold, up to 10 wide (folder-heart's lobes-read-
 * small allowance), shrunk to the room. At 16 the stroke closes it into a small solid heart. No solid.
 */
export default defineIcon({
  id: 'file-heart',
  tier: 'standard',
  tags: ['document', 'favourite', 'love', 'like', 'saved', 'wishlist'],
  category: 'files',
  parts: (ctx) => {
    const { c, f } = placeOnSheet(ctx, (q, g) => heart(ctx, q, g), { hi: 10 / 18, lo: 0.25, enough: 0.45, top: 10, left: 10 });
    return markedFile(ctx, heart(ctx, c, f), c);
  },
});
