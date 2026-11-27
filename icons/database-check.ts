import { defineIcon } from '@castalia/dsl';
import { badgedDatabase } from './database.ts';
import { mailBadgeGlyph } from './mail-open.ts';

/**
 * Database-check: database's cylinder with the mail badge's check (check.ts's mark at the plus's width) in the
 * lower-right corner, the cylinder cut back around it with the badge gap. Solid: the filled cylinder notched
 * along the same line, the check drawn in the notch.
 */
export default defineIcon({
  id: 'database-check',
  tier: 'standard',
  tags: ['storage', 'data', 'db', 'verified', 'synced', 'done'],
  category: 'dev',
  solid: true,
  parts: (ctx) => badgedDatabase(ctx, mailBadgeGlyph(ctx, 'check')),
});
