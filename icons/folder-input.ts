import { defineIcon, part } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { arrowBetween } from './arrow-up.ts';
import { FOLDER, FOLDER_MARK_C, folderClearOf, folderRoom } from './folder-check.ts';

/**
 * Folder-input: an arrow (arrow-up's `arrowBetween`) entering the folder through its left wall, tail at the
 * live area's edge, head inside the body. The wall is cut back a stroke either side of the shaft. Head wings
 * 3.5, held to the body's height at 16. No solid.
 */
export default defineIcon({
  id: 'folder-input',
  tier: 'standard',
  tags: ['directory', 'import', 'move', 'enter', 'arrow', 'add'],
  category: 'files',
  parts: (ctx) => {
    const y = FOLDER_MARK_C[1];
    const wing = Math.min(3.5, folderRoom(ctx).down);
    const arrow = arrowBetween(ctx, [FOLDER.l - 0.5, y], [14, y], wing);
    return {
      folder: part(folderClearOf(ctx, arrow), { origin: ctx.p(12, 12) }),
      arrow: part(arrow),
    };
  },
  motion: { recipes: [nudge('arrow', [1, 0])] },
});
