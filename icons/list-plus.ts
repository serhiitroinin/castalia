import { defineIcon } from '@castalia/dsl';
import { cornerGlyph } from './_badge.ts';
import { cornerRows } from './_rows.ts';

/** The corner-mark list rows (`_rows.ts`'s `cornerRows`), under list-plus's old name. */
export const listRows = cornerRows;

/**
 * List-plus: the list family's three rows, the lower ones cut short around the rulebook plus at the corner badge
 * (18 18, arms 3). No solid.
 */
export default defineIcon({
  id: 'list-plus',
  tier: 'lean',
  tags: ['add to list', 'add item', 'list', 'new', 'insert', 'plus'],
  category: 'text-editing',
  parts: (ctx) => cornerRows(ctx, cornerGlyph(ctx, 'plus')),
});
