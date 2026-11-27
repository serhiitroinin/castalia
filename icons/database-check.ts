import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { badgedDatabase } from './database.ts';

/**
 * Database-check: database's cylinder with `_badge`'s corner check (the rulebook badge, bottom right), cut
 * back around it with the badge gap. Solid: the filled cylinder notched along the same line, the check drawn
 * in the notch.
 */
export default defineIcon({
  id: 'database-check',
  tier: 'standard',
  tags: ['storage', 'data', 'db', 'verified', 'synced', 'done'],
  category: 'dev',
  solid: true,
  parts: (ctx) => badgedDatabase(ctx, cornerGlyph(ctx, 'check'), badgeCentre('check')),
});
