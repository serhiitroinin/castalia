import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { badgedUser } from './user-plus.ts';

/**
 * User-alert: user-plus's person with `_badge`'s corner exclamation (the rulebook badge, bottom right), cut
 * back around it with the badge gap. A person needing attention. Solid: head and shoulders filled, the
 * shoulders notched along the same line.
 */
export default defineIcon({
  id: 'user-alert',
  tier: 'standard',
  tags: ['person', 'warning', 'error', 'exclamation', 'account', 'attention'],
  category: 'people',
  solid: true,
  parts: (ctx) => badgedUser(ctx, cornerGlyph(ctx, 'alert'), badgeCentre('alert')),
});
