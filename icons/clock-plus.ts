import { defineIcon } from '@castalia/dsl';
import { badgedClock } from './clock.ts';
import { badgeGlyph } from './heart-plus.ts';

/**
 * Clock-plus: the clock with heart-plus's corner plus (circle-plus's mark, arms 2.75) bottom right, ring and
 * hands cut back around it with the badge gap. Add a time or a reminder. No solid.
 */
export default defineIcon({
  id: 'clock-plus',
  tier: 'standard',
  tags: ['add time', 'schedule', 'reminder', 'new', 'time', 'plus'],
  category: 'time',
  parts: (ctx) => badgedClock(ctx, badgeGlyph(ctx, 'plus')),
});
