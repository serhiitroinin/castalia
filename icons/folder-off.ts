import { defineIcon, part } from '@castalia/dsl';
import { badgeGap } from './_badge.ts';
import { clearOf, CRUMB, dropScraps, offSlash } from './_cut.ts';
import { drawOn } from './_motion.ts';
import { folderBody } from './folder-check.ts';

/**
 * Folder-off: folder-check's folder (no flap or label), whole, crossed by the `off` slash (full TLBR diagonal, the
 * line of `badge('off')`, as every -off icon). The diagonal grazes the tab's sloped top edge, so cutting the folder
 * around it (bell-off) took the tab and the folder stopped reading as a folder. Instead the folder stays whole and
 * the slash passes under its outline (the candy-off gap, `cutSlash`'s rule): cut back the badge gap (a stroke at 16)
 * where it meets the ink, crumbs dropped, so it runs across the body from under the tab to the bottom-right corner.
 * No solid.
 */
export default defineIcon({
  id: 'folder-off',
  tier: 'standard',
  tags: ['directory', 'disabled', 'unavailable', 'blocked', 'slash', 'off'],
  category: 'files',
  parts: (ctx) => {
    const folder = folderBody(ctx);
    return {
      folder: part([folder], { origin: ctx.p(12, 12) }),
      off: part(dropScraps(ctx, clearOf(ctx, [offSlash(ctx)], [folder], badgeGap(ctx)), CRUMB)),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
