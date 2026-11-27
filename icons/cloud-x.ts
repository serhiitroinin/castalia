import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { badgedCloud } from './cloud.ts';

/**
 * Cloud-x: cloud's outline with `_badge`'s corner x (the rulebook badge, bottom right), cut back around it
 * with the badge gap. Solid: the filled cloud notched along the same line, the x drawn in it.
 */
export default defineIcon({
  id: 'cloud-x',
  tier: 'standard',
  tags: ['cloud', 'sync error', 'failed', 'offline', 'cancel', 'error'],
  category: 'weather',
  solid: true,
  parts: (ctx) => badgedCloud(ctx, cornerGlyph(ctx, 'x'), badgeCentre('x')),
});
