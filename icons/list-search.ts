import { defineIcon } from '@castalia/dsl';
import { magnifier } from './book-search.ts';
import { cornerRows } from './_rows.ts';

/** List-search: the list family's three rows (list-plus's) with mail-search's magnifier (ring at 18.25 18.25, handle to 21.5) in the corner. No solid. */
export default defineIcon({
  id: 'list-search',
  tier: 'lean',
  tags: ['search list', 'find', 'lookup', 'list', 'magnifier', 'items'],
  category: 'text-editing',
  parts: (ctx) => cornerRows(ctx, magnifier(ctx, [18.25, 18.25], 21.5)),
});
