import { defineIcon, type Vec } from '@castalia/dsl';
import { magnifier } from './book-search.ts';
import { badgedDatabase } from './database.ts';

/** Magnifier centre (UI units): mail-search's, handle out to 21.5. */
const LENS_C: Vec = [18.25, 18.25];

/**
 * Database-search: database's cylinder with book-search's magnifier as the corner badge (as mail-search), the
 * cylinder cut back around it with the badge gap. No solid.
 */
export default defineIcon({
  id: 'database-search',
  tier: 'standard',
  tags: ['storage', 'data', 'db', 'query', 'find', 'lookup'],
  category: 'dev',
  parts: (ctx) => badgedDatabase(ctx, magnifier(ctx, LENS_C, 21.5), LENS_C),
});
