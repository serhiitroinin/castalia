import { defineIcon } from '@castalia/dsl';
import { badgedDatabase } from './database.ts';
import { mailBadgeGlyph } from './mail-open.ts';

/**
 * Database-x: database's cylinder with the mail badge's x (heart-plus's plus turned 45°) in the lower-right
 * corner, the cylinder cut back around it with the badge gap. Solid: the filled cylinder notched along the
 * same line, the x drawn in the notch.
 */
export default defineIcon({
  id: 'database-x',
  tier: 'standard',
  tags: ['storage', 'data', 'db', 'delete', 'error', 'failed'],
  category: 'dev',
  solid: true,
  parts: (ctx) => badgedDatabase(ctx, mailBadgeGlyph(ctx, 'x')),
});
