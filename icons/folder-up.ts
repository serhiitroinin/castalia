import { defineIcon, part } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { arrowBetween } from './arrow-up.ts';
import { FOLDER_MARK_C, fitInFolder, inFolder, markedFolder } from './folder-check.ts';

/** folder-down's arrow turned back up: 12 long with arrow-right's 4.5 head, authored about (12, 12). */
const TAIL = [12, 18] as const;
const TIP = [12, 6] as const;

/**
 * Folder-up: folder-down's drawing with the arrow pointing up, centred in the body and scaled to keep a
 * stroke clear of the edges, so the pair are mirror images. Upload from a folder. No solid.
 */
export default defineIcon({
  id: 'folder-up',
  tier: 'standard',
  tags: ['directory', 'upload', 'export', 'arrow', 'send', 'raise'],
  category: 'files',
  parts: (ctx) => {
    const arrow = (f: number) => arrowBetween(inFolder(ctx, FOLDER_MARK_C, f), TAIL, TIP);
    const { folder } = markedFolder(ctx, []);
    return { folder, arrow: part(arrow(fitInFolder(ctx, arrow))) };
  },
  motion: { recipes: [nudge('arrow', [0, -1])] },
});
