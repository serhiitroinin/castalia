import { defineIcon } from '@castalia/dsl';
import { calPlus, markedCalendar } from './calendar-check.ts';

/** Calendar-minus: calendar-plus with only the bar. Remove an event. Solid: the filled page with the bar cut out. */
export default defineIcon({
  id: 'calendar-minus',
  tier: 'standard',
  tags: ['date', 'event', 'remove', 'delete', 'subtract', 'minus'],
  category: 'time',
  solid: true,
  parts: (ctx) => markedCalendar(ctx, calPlus(ctx, true)),
});
