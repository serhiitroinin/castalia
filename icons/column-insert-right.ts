import { defineIcon } from '@castalia/dsl';
import { columnInsert } from './column-insert-left.ts';

/** column-insert-left mirrored: the table column with the plus on its right. No solid. */
export default defineIcon({
  id: 'column-insert-right',
  tier: 'standard',
  tags: ['table', 'column', 'insert', 'spreadsheet', 'after', 'add'],
  category: 'dev',
  parts: (ctx) => columnInsert(ctx, 'right'),
});
