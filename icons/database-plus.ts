import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { badgedDatabase } from './database.ts';

/**
 * Database-plus: database's cylinder with `_badge`'s corner plus (the rulebook badge, bottom right), cut back
 * around it with the badge gap. Solid: the filled cylinder notched along the same line, the plus drawn in the
 * notch.
 */
export default defineIcon({
  id: 'database-plus',
  tier: 'standard',
  tags: ['storage', 'data', 'db', 'add', 'create', 'sql'],
  category: 'dev',
  solid: true,
  parts: (ctx) => badgedDatabase(ctx, cornerGlyph(ctx, 'plus'), badgeCentre('plus')),
});
