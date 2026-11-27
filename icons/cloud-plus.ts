import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { badgedCloud } from './cloud.ts';

/**
 * Cloud-plus: cloud's outline with `_badge`'s corner plus (the rulebook badge, bottom right), cut back around
 * it with the badge gap. No solid.
 */
export default defineIcon({
  id: 'cloud-plus',
  tier: 'standard',
  tags: ['cloud', 'add', 'create', 'storage', 'online', 'new'],
  category: 'weather',
  parts: (ctx) => badgedCloud(ctx, cornerGlyph(ctx, 'plus'), badgeCentre('plus')),
});
