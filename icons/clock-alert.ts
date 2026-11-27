import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { badgedClock } from './clock.ts';

/**
 * Clock-alert: the clock with `_badge`'s corner exclamation (the rulebook badge, bottom right), cut back
 * around it with the badge gap. Overdue, late, deadline. Solid: the disc is notched along the same line, hands
 * cut out.
 */
export default defineIcon({
  id: 'clock-alert',
  tier: 'standard',
  tags: ['overdue', 'late', 'deadline', 'warning', 'time', 'exclamation'],
  category: 'time',
  solid: true,
  parts: (ctx) => badgedClock(ctx, cornerGlyph(ctx, 'alert'), badgeCentre('alert')),
});
