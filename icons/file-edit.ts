import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { wiggle } from './_motion.ts';
import { badgedFile } from './file-check.ts';

/**
 * File-edit: the bare sheet with `_badge`'s corner pencil (the rulebook badge, bottom right), cut back around
 * it with the badge gap. No solid (as clipboard-edit).
 */
export default defineIcon({
  id: 'file-edit',
  tier: 'standard',
  tags: ['document', 'edit', 'write', 'pencil', 'draft', 'modify'],
  category: 'files',
  parts: (ctx) => badgedFile(ctx, cornerGlyph(ctx, 'edit'), badgeCentre('edit')),
  motion: { recipes: [wiggle('badge')] },
});
