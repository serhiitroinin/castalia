import { defineIcon } from '@castalia/dsl';
import { badgedDatabase } from './database.ts';
import { mailBadgeGlyph } from './mail-open.ts';

/**
 * Database-plus: database's cylinder with the mail badge's plus (heart-plus's, arms 2.75) in the lower-right
 * corner, the cylinder cut back around it with the badge gap. Solid: the filled cylinder notched along the
 * same line, the plus drawn in the notch.
 */
export default defineIcon({
  id: 'database-plus',
  tier: 'standard',
  tags: ['storage', 'data', 'db', 'add', 'create', 'sql'],
  category: 'dev',
  solid: true,
  parts: (ctx) => badgedDatabase(ctx, mailBadgeGlyph(ctx, 'plus')),
});
