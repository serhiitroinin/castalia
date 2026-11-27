import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { badgedDatabase } from './database.ts';

/**
 * Database-search: database's cylinder with `_badge`'s corner magnifier (the rulebook badge, bottom right),
 * cut back around it with the badge gap. No solid.
 */
export default defineIcon({
  id: 'database-search',
  tier: 'standard',
  tags: ['storage', 'data', 'db', 'query', 'find', 'lookup'],
  category: 'dev',
  parts: (ctx) => badgedDatabase(ctx, cornerGlyph(ctx, 'search'), badgeCentre('search')),
});
