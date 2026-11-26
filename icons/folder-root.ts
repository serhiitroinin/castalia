import { defineIcon, dot, line, part, polyline, type Ctx, type Element } from '@castalia/dsl';
import { FOLDER, FOLDER_MARK_C, folderBody, is16, strokeK } from './folder-check.ts';

/**
 * The root mark, a dot-and-line hierarchy centred in the folder: a root node at the top, a stem down to a
 * bar, and the bar's ends turning down (reach 1.2) into two child nodes. Nodes are dots a little over the
 * stroke (half stroke + 0.6, as folder-git's); root and children sit a stroke of ink clear of the body's top
 * and floor, the children `SPREAD` either side.
 *
 * 16: three levels of nodes don't fit the body's 13.5 under a 2.25 stroke (they merge into a blob), so the
 * root node goes and the stem rises into the folder's top edge: the folder itself is the root. The mark moves
 * 1.5 right so the stem meets the top clear of the tab's step, children 3 either side, a stroke off the wall.
 */
const SPREAD = 4;

export function rootMark(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const k = strokeK(ctx);
  const r = k / 2 + 0.6;
  const cx = FOLDER_MARK_C[0];
  const top = FOLDER.t + 1.5 * k + r;
  const bot = FOLDER.b - 1.5 * k - r;
  const bar = (top + bot) / 2;
  if (is16(ctx)) {
    const x = cx + 1.5;
    const y = bot - 3.25;
    return [
      line(p(x, FOLDER.t), p(x, y)),
      polyline([p(x - 3, bot), [...p(x - 3, y), s(1.2)], [...p(x + 3, y), s(1.2)], p(x + 3, bot)]),
      dot(p(x - 3, bot), s(r)),
      dot(p(x + 3, bot), s(r)),
    ];
  }
  return [
    line(p(cx, top), p(cx, bar)),
    polyline([p(cx - SPREAD, bot), [...p(cx - SPREAD, bar), s(1.2)], [...p(cx + SPREAD, bar), s(1.2)], p(cx + SPREAD, bot)]),
    dot(p(cx, top), s(r)),
    dot(p(cx - SPREAD, bot), s(r)),
    dot(p(cx + SPREAD, bot), s(r)),
  ];
}

/**
 * Folder-root: folder-check's folder (no flap or label) with a dot-and-line hierarchy mark, one node
 * branching into two: the top of the tree. No solid.
 */
export default defineIcon({
  id: 'folder-root',
  tier: 'standard',
  tags: ['directory', 'root', 'base', 'top level', 'tree', 'hierarchy'],
  category: 'files',
  parts: (ctx) => ({
    folder: part([folderBody(ctx)], { origin: ctx.p(12, 12) }),
    mark: part(rootMark(ctx)),
  }),
});
