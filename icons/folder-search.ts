import { defineIcon } from '@castalia/dsl';
import { magnifier } from './book-search.ts';
import { badgedFolder } from './folder-check.ts';

/**
 * Folder-search: folder-check's folder with book-search's magnifier as the corner badge, the folder cut
 * back around it with the badge gap. No solid.
 */
export default defineIcon({
  id: 'folder-search',
  tier: 'standard',
  tags: ['directory', 'find', 'lookup', 'magnifier', 'browse', 'explore'],
  category: 'files',
  parts: (ctx) => badgedFolder(ctx, magnifier(ctx)),
});
