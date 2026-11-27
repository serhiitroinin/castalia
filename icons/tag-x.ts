import { defineIcon } from '@castalia/dsl';
import { badgePart, cornerGlyph } from './_badge.ts';
import { badgedTag } from './tag.ts';

/**
 * Tag-x: tag's price tag with the shared corner x (`_badge.ts`) (bottom right, beside the tag's lower long side),
 * the tag cut back around it with the badge gap (`badgedTag`). No solid.
 */
export default defineIcon({
  id: 'tag-x',
  tier: 'standard',
  tags: ['remove tag', 'untag', 'label', 'price', 'remove', 'clear'],
  category: 'commerce',
  parts: (ctx) => ({ ...badgedTag(ctx, cornerGlyph(ctx, 'x')), badge: badgePart(ctx, 'x') }),
});
