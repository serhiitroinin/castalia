import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { badgedClock } from './clock.ts';

/**
 * Clock-plus: the clock with `_badge`'s corner plus (the rulebook badge, bottom right), cut back around it
 * with the badge gap. Add a time or a reminder. No solid.
 */
export default defineIcon({
  id: 'clock-plus',
  tier: 'standard',
  tags: ['add time', 'schedule', 'reminder', 'new', 'time', 'plus'],
  category: 'time',
  parts: (ctx) => badgedClock(ctx, cornerGlyph(ctx, 'plus'), badgeCentre('plus')),
});
