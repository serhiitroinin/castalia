import { defineIcon } from '@castalia/dsl';
import { cornerGlyph } from './_badge.ts';
import { badgedLink } from './link-plus.ts';

/** Link-x: link-plus's chain with `_badge`'s corner x (the rulebook badge, bottom right) for the plus. No solid. */
export default defineIcon({
  id: 'link-x',
  tier: 'lean',
  tags: ['link', 'chain', 'hyperlink', 'url', 'remove', 'cancel'],
  category: 'actions',
  parts: (ctx) => badgedLink(ctx, cornerGlyph(ctx, 'x')),
});
