import { defineIcon } from '@castalia/dsl';
import { badgeCheck, badgedFile } from './file-check.ts';

/**
 * File-corner-check: the bare sheet with check.ts's mark as a corner badge (heart-check's width, 6) at
 * the bottom right, the page cut back around it with the badge gap. Unlike file-check, whose check sits
 * on the sheet. No solid.
 */
export default defineIcon({
  id: 'file-corner-check',
  tier: 'standard',
  tags: ['document', 'verified', 'approved', 'done', 'checked', 'complete'],
  category: 'files',
  parts: (ctx) => badgedFile(ctx, [badgeCheck(ctx)]),
});
