import { defineIcon } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { arrowBetween } from './arrow-up.ts';
import { badgedFile, FILE_BADGE_C, is16 } from './file-check.ts';

/**
 * File-down: the bare sheet with a short down arrow (arrow-up's arrow turned down, 3 wings) as a corner
 * badge over its lower-right corner, the page cut back around it. Unlike file-arrow-down, whose arrow
 * runs down the sheet. Direction glyph: no solid.
 */
export default defineIcon({
  id: 'file-down',
  tier: 'standard',
  tags: ['download', 'document', 'save', 'import', 'receive', 'arrow'],
  category: 'files',
  parts: (ctx) => {
    const [x] = FILE_BADGE_C;
    const wing = is16(ctx) ? 3 : 3.25;
    return badgedFile(ctx, arrowBetween(ctx, [x, 13.5], [x, 21.25], wing));
  },
  motion: { recipes: [nudge('badge', [0, 1])] },
});
