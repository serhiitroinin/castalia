import { defineIcon } from '@castalia/dsl';
import { exclamation } from './circle-alert.ts';
import { FOLDER_MARK_C, fitInFolder, inFolder, is16, knocked, markedFolder } from './folder-check.ts';

/**
 * Folder-alert: folder-check's folder with circle-alert's exclamation centred in the body, at full size
 * where it fits and shortened (stem and dot gap together) until it keeps a stroke clear of the edges. At 16, where the body has room for 4.5 units of mark, the stem is cut to 1 so the dot keeps a pixel
 * clear of it. No solid.
 */
export default defineIcon({
  id: 'folder-alert',
  tier: 'standard',
  tags: ['directory', 'warning', 'error', 'exclamation', 'attention', 'important'],
  category: 'files',
  parts: (ctx) => {
    if (is16(ctx)) return markedFolder(ctx, knocked(ctx, exclamation(inFolder(ctx), 1, 3.5)));
    const f = fitInFolder(ctx, (g) => exclamation(inFolder(ctx, FOLDER_MARK_C, g)));
    return markedFolder(ctx, knocked(ctx, exclamation(inFolder(ctx, FOLDER_MARK_C, f))));
  },
});
