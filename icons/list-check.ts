import { defineIcon } from '@castalia/dsl';
import { listRows } from './list.ts';

/** List-check: list's rows, two bare full lines and a checked last item. A glyph: no solid. */
export default defineIcon({
  id: 'list-check',
  tier: 'lean',
  glyph: true,
  tags: ['checklist', 'task', 'todo', 'done', 'checked', 'item'],
  category: 'text-editing',
  parts: (ctx) => listRows(ctx, ['none', 'none', 'check']),
});
