import { defineIcon, part } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { markedFile, sheetArrow } from './file-check.ts';

/**
 * File-arrow-up: the sheet with arrow-up's arrow standing on it, foot a stroke above the floor, head as
 * high as the fold allows (file-check's `sheetArrow`). Upload a document. No solid.
 */
export default defineIcon({
  id: 'file-arrow-up',
  tier: 'standard',
  tags: ['upload', 'document', 'export', 'send', 'publish', 'arrow'],
  category: 'files',
  parts: (ctx) => {
    const { page } = markedFile(ctx, []);
    return { page, arrow: part(sheetArrow(ctx, 'up')) };
  },
  motion: { recipes: [nudge('arrow', [0, -1])] },
});
