import { defineIcon, dot, line, part, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { folderClearOf, strokeK } from './folder-check.ts';

/**
 * The share mark's nodes (UI units) for dot radius `r`: one on the left, two stacked at the right, the
 * right dots' rims on the live area's edge (22) at x, the bottom one 0.75 up so every target's badge stays inside.
 */
const nodes = (r: number) => ({ l: [14, 17] as Vec, t: [22 - r, 13.25] as Vec, b: [22 - r, 21.25 - r] as Vec });
const nodeR = (ctx: Ctx): number => strokeK(ctx) / 2 + 0.75;
/** Centre of the share mark, for the solid notch / badge origin. */
export const SHARE_C: Vec = [18, 17.5];

/**
 * The share mark as a corner badge: three nodes (dots a little over the stroke, half stroke + 0.75, a hair over
 * folder-git's) with the left one joined to the two on the right. The joins run centre to centre; the dots
 * cover their ends.
 */
export function shareMark(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const r = nodeR(ctx);
  const { l, t, b } = nodes(r);
  return [line(p(...l), p(...t)), line(p(...l), p(...b)), dot(p(...l), s(r)), dot(p(...t), s(r)), dot(p(...b), s(r))];
}

/**
 * Folder-share: folder-check's folder with the share mark (three joined nodes) as the corner badge, the
 * folder cut back around it with the badge gap (a stroke at 16), as badgedFolder does. The right wall
 * between the two right nodes goes too (an unseen guard joins them), so no stub is left between them.
 * No solid.
 */
export default defineIcon({
  id: 'folder-share',
  tier: 'standard',
  tags: ['directory', 'shared', 'share', 'collaborate', 'send', 'network'],
  category: 'files',
  parts: (ctx) => {
    const { p, grid, stroke } = ctx;
    const mark = shareMark(ctx);
    const { t, b } = nodes(nodeR(ctx));
    const guard = [...mark, line(p(...t), p(...b))];
    return {
      folder: part(folderClearOf(ctx, guard, Math.max(grid.badge.gap, stroke)), { origin: p(12, 12) }),
      badge: part(mark, { origin: p(...SHARE_C) }),
    };
  },
});
