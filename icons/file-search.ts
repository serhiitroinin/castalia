import { defineIcon } from '@castalia/dsl';
import { magnifier } from './book-search.ts';
import { badgedFile } from './file-check.ts';

/**
 * File-search: the bare sheet with book-search's magnifier as the corner badge, the page cut back around it
 * with the badge gap (as folder-search). No solid.
 */
export default defineIcon({
  id: 'file-search',
  tier: 'standard',
  tags: ['document', 'find', 'lookup', 'magnifier', 'browse', 'locate'],
  category: 'files',
  parts: (ctx) => badgedFile(ctx, magnifier(ctx)),
});
