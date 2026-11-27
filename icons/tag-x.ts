import { defineIcon } from '@castalia/dsl';
import { mailBadgeGlyph } from './mail-open.ts';
import { badgedTag } from './tag.ts';

/**
 * Tag-x: tag's price tag with mail-open's x at the corner badge (bottom right, beside the tag's lower long side),
 * the tag cut back around it with the badge gap (`badgedTag`). No solid.
 */
export default defineIcon({
  id: 'tag-x',
  tier: 'standard',
  tags: ['remove tag', 'untag', 'label', 'price', 'remove', 'clear'],
  category: 'commerce',
  parts: (ctx) => badgedTag(ctx, mailBadgeGlyph(ctx, 'x')),
});
