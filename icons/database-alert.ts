import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { badgedDatabase } from './database.ts';

/**
 * Database-alert: database's cylinder with `_badge`'s corner exclamation (the rulebook badge, bottom right),
 * cut back around it with the badge gap. Solid: the filled cylinder notched along the same line.
 */
export default defineIcon({
  id: 'database-alert',
  tier: 'standard',
  tags: ['storage', 'data', 'db', 'warning', 'error', 'exclamation'],
  category: 'dev',
  solid: true,
  parts: (ctx) => badgedDatabase(ctx, cornerGlyph(ctx, 'alert'), badgeCentre('alert')),
});
