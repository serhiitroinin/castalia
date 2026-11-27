import { defineIcon } from '@castalia/dsl';
import { magnifier } from './book-search.ts';
import { badgedCalendar } from './calendar-check.ts';

/** Calendar-search: the calendar with book-search's magnifier at its lower-right corner, the page cut back around it. No solid. */
export default defineIcon({
  id: 'calendar-search',
  tier: 'standard',
  tags: ['date', 'event', 'find', 'lookup', 'magnifier', 'browse'],
  category: 'time',
  parts: (ctx) => badgedCalendar(ctx, magnifier(ctx), [17.25, 17.25]),
});
