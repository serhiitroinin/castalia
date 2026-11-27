import { defineIcon } from '@castalia/dsl';
import { badgedCalendar } from './calendar-check.ts';
import { badgeClock, CLOCK_C } from './clipboard-clock.ts';

/**
 * Calendar-clock: the calendar with clipboard-clock's small clock (`badgeClock`, exported there) at its
 * lower-right corner, the page cut back around it. A scheduled time. No solid.
 */
export default defineIcon({
  id: 'calendar-clock',
  tier: 'standard',
  tags: ['date', 'time', 'schedule', 'appointment', 'deadline', 'pending'],
  category: 'time',
  parts: (ctx) => badgedCalendar(ctx, badgeClock(ctx), CLOCK_C),
});
