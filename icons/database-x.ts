import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { badgedDatabase } from './database.ts';

/**
 * Database-x: database's cylinder with `_badge`'s corner x (the rulebook badge, bottom right), cut back around
 * it with the badge gap. Solid: the filled cylinder notched along the same line, the x drawn in the notch.
 */
export default defineIcon({
  id: 'database-x',
  tier: 'standard',
  tags: ['storage', 'data', 'db', 'delete', 'error', 'failed'],
  category: 'dev',
  solid: true,
  parts: (ctx) => badgedDatabase(ctx, cornerGlyph(ctx, 'x'), badgeCentre('x')),
});
