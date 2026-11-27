import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { badgedGear } from './settings-alert.ts';

/**
 * Settings-search: gear.ts's wheel with `_badge`'s corner magnifier (the rulebook badge, bottom right), the wheel
 * cut back around it with the badge gap. No solid.
 */
export default defineIcon({
  id: 'settings-search',
  tier: 'standard',
  tags: ['gear', 'cog', 'find setting', 'search settings', 'preferences', 'magnifier'],
  category: 'system',
  parts: (ctx) => badgedGear(ctx, cornerGlyph(ctx, 'search'), badgeCentre('search')),
});
