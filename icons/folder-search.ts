import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { badgedFolder } from './folder-check.ts';

/**
 * Folder-search: folder-check's folder with `_badge`'s corner magnifier (the rulebook badge, bottom right),
 * cut back around it with the badge gap. No solid.
 */
export default defineIcon({
  id: 'folder-search',
  tier: 'standard',
  tags: ['directory', 'find', 'lookup', 'magnifier', 'browse', 'explore'],
  category: 'files',
  parts: (ctx) => badgedFolder(ctx, cornerGlyph(ctx, 'search'), badgeCentre('search')),
});
