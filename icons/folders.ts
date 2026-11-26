import { defineIcon, elementGeometry, geometry as G, part, polygon, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { FOLDER } from './folder-check.ts';
import { insideOf, trim } from './image.ts';

/**
 * Two folder.ts silhouettes at 0.75 (14.25 × 12 with the tab), the front one 4.75 down and right of the
 * back (a hair over two strokes at 16, so the back's side survives the trim). Centres in UI units; the
 * pair spans 2.5–21.5 × 3.5–20.25.
 */
const F = 0.75;
const STEP = 4.75;
const FRONT: Vec = [14.375, 14.25];
const BACK: Vec = [FRONT[0] - STEP, FRONT[1] - STEP];

/** folder-check's folder silhouette scaled by `F` about `c`, its corner reaches kept on the scale. */
function smallFolder({ p, s }: Ctx, c: Vec, options: { fill?: boolean } = {}): Element {
  const { l, r, t, b, tabT, tabR, tabX } = FOLDER;
  const q = (x: number, y: number) => p(c[0] + (x - 12) * F, c[1] + (y - 12) * F);
  return polygon(
    [
      [...q(l, tabT), s(3.5)],
      [...q(tabR, tabT), s(1.2)],
      [...q(tabX, t), s(1.2)],
      [...q(r, t), s(4.5)],
      [...q(r, b), s(4.5)],
      [...q(l, b), s(4.5)],
    ],
    options,
  );
}

/**
 * Folders: a stack of two folders. The back one shows only its tab top and left side, an L, cut a
 * stroke of ink clear of the front one, as images and copy trim their back sheets. Solid: the front
 * folder fills; the back stays a line.
 */
export default defineIcon({
  id: 'folders',
  tier: 'standard',
  tags: ['directories', 'files', 'collection', 'archive', 'organize', 'storage'],
  category: 'files',
  solid: true,
  parts: (ctx: Ctx) => {
    const { stroke, grid } = ctx;
    const front = smallFolder(ctx, FRONT, { fill: true });
    const frontSp = elementGeometry(front, grid)[0]!;
    const inFront = insideOf(frontSp);
    const clear = stroke + Math.max(grid.badge.gap, stroke);
    // The back's tab stops where its step down begins, so no stub of its top edge pokes out beside the front tab.
    const tabEnd = ctx.p(BACK[0] + (FOLDER.tabR - 12) * F - 1.2, 0)[0];
    const hidden = (q: Vec): boolean => q[0] > tabEnd || inFront(q) || G.nearestOnSubpath(frontSp, q).distance < clear;
    const back = trim(ctx, smallFolder(ctx, BACK), hidden);
    return {
      back: part(back),
      front: part([front]),
    };
  },
});
