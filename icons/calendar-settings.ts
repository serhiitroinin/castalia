import { defineIcon } from '@castalia/dsl';
import { badgedCalendar } from './calendar-check.ts';
import { badgeGear, GEAR_C } from './folder-settings.ts';

/** Calendar-settings: the calendar with folder-settings' badge gear at its lower-right corner, the page cut back around it. No solid. */
export default defineIcon({
  id: 'calendar-settings',
  tier: 'standard',
  tags: ['date', 'event', 'gear', 'cog', 'preferences', 'configure'],
  category: 'time',
  parts: (ctx) => badgedCalendar(ctx, badgeGear(ctx), GEAR_C),
});
