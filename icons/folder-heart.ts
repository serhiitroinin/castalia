import { defineIcon, geometry as G, parsePath, path } from '@castalia/dsl';
import { FOLDER_MARK_C, folderMarkArm, markedFolder } from './folder-check.ts';
import { HEART } from './heart-plus.ts';

/** Centre of heart-plus's HEART outline (box 3–21 × 4.25–20.35). */
const HEART_C = [12, 12.3] as const;

/**
 * Folder-heart: heart-plus's heart centred in the folder, 2.2 × the folder's mark arm wide (as clipboard-heart
 * and book-heart: lobes read smaller than straight arms). At 16 the stroke closes it into a small solid heart.
 * No solid.
 */
export default defineIcon({
  id: 'folder-heart',
  tier: 'standard',
  tags: ['directory', 'favourite', 'love', 'like', 'saved', 'wishlist'],
  category: 'files',
  parts: (ctx) => {
    const { p } = ctx;
    const k = (2.2 * folderMarkArm(ctx)) / 18;
    const [cx, cy] = FOLDER_MARK_C;
    const sps = parsePath(HEART).map((sp) =>
      G.mapSubpath(sp, ([x, y]) => p(cx + (x - HEART_C[0]) * k, cy + (y - HEART_C[1]) * k)),
    );
    return markedFolder(ctx, [path(G.subpathsToD(sps))]);
  },
});
