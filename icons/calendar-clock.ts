import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { badgedCalendar } from './calendar-check.ts';

/**
 * Calendar-clock: the calendar with `_badge`'s corner clock (the rulebook badge, bottom right), cut back
 * around it with the badge gap. A scheduled time. No solid.
 */
export default defineIcon({
  id: 'calendar-clock',
  tier: 'standard',
  tags: ['date', 'time', 'schedule', 'appointment', 'deadline', 'pending'],
  category: 'time',
  parts: (ctx) => badgedCalendar(ctx, cornerGlyph(ctx, 'clock'), badgeCentre('clock')),
});
