import { defineIcon } from '@castalia/dsl';
import { mailBadgeGlyph } from './mail-open.ts';
import { badgedTag } from './tag.ts';

/**
 * Tag-plus: tag's price tag with mail-open's plus at the corner badge (bottom right, beside the tag's lower long
 * side), the tag cut back around it with the badge gap (`badgedTag`). No solid.
 */
export default defineIcon({
  id: 'tag-plus',
  tier: 'standard',
  tags: ['add tag', 'label', 'price', 'add', 'new', 'tagging'],
  category: 'commerce',
  parts: (ctx) => badgedTag(ctx, mailBadgeGlyph(ctx, 'plus')),
});
