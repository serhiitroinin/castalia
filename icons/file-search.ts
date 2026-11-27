import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { badgedFile } from './file-check.ts';

/**
 * File-search: the bare sheet with `_badge`'s corner magnifier (the rulebook badge, bottom right), cut back
 * around it with the badge gap. No solid.
 */
export default defineIcon({
  id: 'file-search',
  tier: 'standard',
  tags: ['document', 'find', 'lookup', 'magnifier', 'browse', 'locate'],
  category: 'files',
  parts: (ctx) => badgedFile(ctx, cornerGlyph(ctx, 'search'), badgeCentre('search')),
});
