import { defineIcon, type Vec } from '@castalia/dsl';
import { wiggle } from './_motion.ts';
import { badgePencil } from './clipboard-edit.ts';
import { badgedFile } from './file-check.ts';

/** Pencil centre (UI units): clipboard-edit's stub across the sheet's lower-right corner. */
const PENCIL_C: Vec = [19.25, 16.6];

/**
 * File-edit: the bare sheet with clipboard-edit's pencil stub laid across its lower-right corner, the page
 * cut back around it with the badge gap. No solid (as clipboard-edit).
 */
export default defineIcon({
  id: 'file-edit',
  tier: 'standard',
  tags: ['document', 'edit', 'write', 'pencil', 'draft', 'modify'],
  category: 'files',
  parts: (ctx) => badgedFile(ctx, badgePencil(ctx, PENCIL_C), PENCIL_C),
  motion: { recipes: [wiggle('badge')] },
});
