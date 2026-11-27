import { defineIcon } from '@castalia/dsl';
import { badgePart, cornerGlyph } from './_badge.ts';
import { badgedTag } from './tag.ts';

/**
 * Tag-plus: tag's price tag with the shared corner plus (`_badge.ts`) (bottom right, beside the tag's lower long
 * side), the tag cut back around it with the badge gap (`badgedTag`). No solid.
 */
export default defineIcon({
  id: 'tag-plus',
  tier: 'standard',
  tags: ['add tag', 'label', 'price', 'add', 'new', 'tagging'],
  category: 'commerce',
  parts: (ctx) => ({ ...badgedTag(ctx, cornerGlyph(ctx, 'plus')), badge: badgePart(ctx, 'plus') }),
});
