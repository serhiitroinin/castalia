import { defineIcon, part } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { arrowBetween } from './arrow-up.ts';
import { FOLDER_MARK_C, fitInFolder, inFolder, markedFolder } from './folder-check.ts';

/** arrow-up's arrow turned down, 12 long with arrow-right's 4.5 head, authored about (12, 12). */
const TAIL = [12, 6] as const;
const TIP = [12, 18] as const;

/**
 * Folder-down: folder-check's folder with arrow-up's arrow pointing down, centred in the body and scaled to
 * keep a stroke clear of the edges. Download into a folder. No solid.
 */
export default defineIcon({
  id: 'folder-down',
  tier: 'standard',
  tags: ['directory', 'download', 'save', 'import', 'arrow', 'receive'],
  category: 'files',
  parts: (ctx) => {
    const arrow = (f: number) => arrowBetween(inFolder(ctx, FOLDER_MARK_C, f), TAIL, TIP);
    const { folder } = markedFolder(ctx, []);
    return { folder, arrow: part(arrow(fitInFolder(ctx, arrow))) };
  },
  motion: { recipes: [nudge('arrow', [0, 1])] },
});
