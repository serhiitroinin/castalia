import { defineIcon } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { listRows } from './list.ts';

/** List-checks: list's rows, the first two checked, the last a bare full line. Motion: the checks draw on. No solid. */
export default defineIcon({
  id: 'list-checks',
  tier: 'lean',
  glyph: true,
  tags: ['checklist', 'todo', 'tasks', 'done', 'completed', 'checked'],
  category: 'text-editing',
  parts: (ctx) => listRows(ctx, ['check', 'check', 'none']),
  motion: { recipes: [drawOn(['markers'])] },
});
