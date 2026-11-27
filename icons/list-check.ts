import { defineIcon } from '@castalia/dsl';
import { cornerGlyph } from './_badge.ts';
import { drawOn } from './_motion.ts';
import { cornerRows } from './_rows.ts';

/**
 * List-check: the list family's three rows with the rulebook check at the corner badge (list-plus's spot), the lower
 * rows cut short around it: a list marked done. list-checks ticks each row instead. Motion: the check draws on.
 * No solid.
 */
export default defineIcon({
  id: 'list-check',
  tier: 'lean',
  tags: ['checklist', 'task', 'todo', 'done', 'checked', 'item'],
  category: 'text-editing',
  parts: (ctx) => cornerRows(ctx, cornerGlyph(ctx, 'check')),
  motion: { recipes: [drawOn(['mark'])] },
});
