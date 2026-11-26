import { defineIcon, dot, line, path, type Ctx, type Element } from '@castalia/dsl';
import { FOLDER_MARK_C, folderRoom, markedFolder, strokeK } from './folder-check.ts';

/**
 * A small branch graph centred in the folder (UI units): the trunk a vertical line on the left with a
 * commit dot at its foot, the branch a dot up right whose curve drops into the trunk three quarters of
 * the way down. Trunk and branch 6 apart; the graph spans the body's room less the dots' overhang. Dots are
 * a little over the stroke (half stroke + 0.6) so they read as nodes.
 */
export function branchGraph(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const [cx, cy] = FOLDER_MARK_C;
  const over = 0.6;
  const r = strokeK(ctx) / 2 + over;
  const down = folderRoom(ctx).down - 0.25 - over;
  const [tx, bx] = [cx - 3, cx + 3];
  const [top, bot] = [cy - down, cy + down];
  const h = bot - top;
  const q = (x: number, y: number): string => p(x, y).map((v) => Math.round(v * 1000) / 1000).join(' ');
  return [
    line(p(tx, top), p(tx, bot)),
    path(`M${q(bx, top)}C${q(bx, top + 0.5 * h)} ${q(tx, top + 0.35 * h)} ${q(tx, top + 0.8 * h)}`),
    dot(p(tx, bot), s(r)),
    dot(p(bx, top), s(r)),
  ];
}

/** Folder-git: folder-check's folder with a small branch graph centred in the body. Repository. No solid. */
export default defineIcon({
  id: 'folder-git',
  tier: 'standard',
  tags: ['directory', 'repository', 'repo', 'branch', 'version control', 'source'],
  category: 'files',
  parts: (ctx) => markedFolder(ctx, branchGraph(ctx)),
});
