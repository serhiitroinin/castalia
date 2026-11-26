import { circle, defineIcon, line, polyline, type Ctx, type Element } from '@castalia/dsl';
import { FOLDER_MARK_C, is16, markedFolder } from './folder-check.ts';

/**
 * A key lying across the folder (UI units): a ring on the left (r 2.5, 2.25 at 16) and a shaft to the
 * right ending in a tooth bent down (reach 1.2); a second, shorter tooth from 24px. 11.75 long (9.5 at 16,
 * to keep a stroke clear of the folder's left wall), centred on `FOLDER_MARK_C`.
 */
export function folderKey(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const [cx, cy] = FOLDER_MARK_C;
  const big = is16(ctx);
  const r = big ? 2.25 : 2.5;
  const half = big ? 4.75 : 5.875;
  const left = cx - half;
  const right = cx + half;
  const ringX = left + r;
  const tooth = big ? 2 : 2.25;
  return [
    circle(p(ringX, cy), s(r)),
    polyline([p(ringX + r, cy), [...p(right, cy), s(1.2)], p(right, cy + tooth)]),
    line(p(right - 3, cy), p(right - 3, cy + tooth - 0.5), { min: 24 }),
  ];
}

/** Folder-key: folder-check's folder with a key across the body. Access, credentials, secrets. No solid. */
export default defineIcon({
  id: 'folder-key',
  tier: 'standard',
  tags: ['directory', 'key', 'password', 'access', 'credentials', 'secure'],
  category: 'files',
  parts: (ctx) => markedFolder(ctx, folderKey(ctx)),
});
