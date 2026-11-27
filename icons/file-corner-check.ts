import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { badgedFile } from './file-check.ts';

/**
 * File-corner-check: the bare sheet with `_badge`'s corner check (the rulebook badge, bottom right), cut back
 * around it with the badge gap. Unlike file-check, whose check sits on the sheet. No solid.
 */
export default defineIcon({
  id: 'file-corner-check',
  tier: 'standard',
  tags: ['document', 'verified', 'approved', 'done', 'checked', 'complete'],
  category: 'files',
  parts: (ctx) => badgedFile(ctx, cornerGlyph(ctx, 'check'), badgeCentre('check')),
});
