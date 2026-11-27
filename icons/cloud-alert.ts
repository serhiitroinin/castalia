import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { badgedCloud } from './cloud.ts';

/**
 * Cloud-alert: cloud's outline with `_badge`'s corner exclamation (the rulebook badge, bottom right), cut back
 * around it with the badge gap. Solid: the filled cloud notched along the same line.
 */
export default defineIcon({
  id: 'cloud-alert',
  tier: 'standard',
  tags: ['cloud', 'warning', 'error', 'exclamation', 'sync problem', 'attention'],
  category: 'weather',
  solid: true,
  parts: (ctx) => badgedCloud(ctx, cornerGlyph(ctx, 'alert'), badgeCentre('alert')),
});
