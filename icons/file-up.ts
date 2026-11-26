import { defineIcon } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { arrowBetween } from './arrow-up.ts';
import { badgedFile, FILE_BADGE_C, is16 } from './file-check.ts';

/**
 * File-up: file-down turned over. The bare sheet with the same short arrow (arrow-up's arrow, 3 wings,
 * 3.25 from 20) as a corner badge over its lower-right corner, pointing up, the page cut back around it.
 * Unlike file-arrow-up, whose arrow runs up the sheet. Direction glyph: no solid.
 */
export default defineIcon({
  id: 'file-up',
  tier: 'standard',
  tags: ['upload', 'document', 'send', 'export', 'publish', 'arrow'],
  category: 'files',
  parts: (ctx) => {
    const [x] = FILE_BADGE_C;
    const wing = is16(ctx) ? 3 : 3.25;
    return badgedFile(ctx, arrowBetween(ctx, [x, 21.25], [x, 13.5], wing));
  },
  motion: { recipes: [nudge('badge', [0, -1])] },
});
