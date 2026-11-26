import { defineIcon, part } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { markedFile, sheetArrow } from './file-check.ts';

/** File-arrow-down: file-arrow-up mirrored, the head at the foot of the sheet. Download a document. No solid. */
export default defineIcon({
  id: 'file-arrow-down',
  tier: 'standard',
  tags: ['download', 'document', 'save', 'import', 'receive', 'arrow'],
  category: 'files',
  parts: (ctx) => {
    const { page } = markedFile(ctx, []);
    return { page, arrow: part(sheetArrow(ctx, 'down')) };
  },
  motion: { recipes: [nudge('arrow', [0, 1])] },
});
