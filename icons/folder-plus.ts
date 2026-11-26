import { defineIcon, line, type Ctx, type Element } from '@castalia/dsl';
import { FOLDER_MARK_C, folderMarkArm, knockIf, markedFolder } from './folder-check.ts';

/**
 * clipboard-plus's mark in the folder: circle-plus's plus at the folder's mark arm (4 / 3.15 / 2.25 at
 * 24 / 20 / 16), centred in the body, knocked out in solid. `minus` keeps only the bar.
 */
export function folderPlus(ctx: Ctx, minus = false): Element[] {
  const { p } = ctx;
  const a = folderMarkArm(ctx);
  const [x, y] = FOLDER_MARK_C;
  const h = line(p(x - a, y), p(x + a, y), knockIf(ctx));
  return minus ? [h] : [h, line(p(x, y - a), p(x, y + a), knockIf(ctx))];
}

/** Folder-plus: folder-check's folder with circle-plus's plus centred in the body. Solid: filled folder, plus cut out. */
export default defineIcon({
  id: 'folder-plus',
  tier: 'standard',
  tags: ['directory', 'new folder', 'add', 'create', 'plus', 'files'],
  category: 'files',
  solid: true,
  parts: (ctx) => markedFolder(ctx, folderPlus(ctx)),
});
