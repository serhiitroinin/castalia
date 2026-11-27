import { defineIcon } from '@castalia/dsl';
import { padlock } from './book-lock.ts';
import { badgedCalendar } from './calendar-check.ts';

/**
 * Calendar-lock: the calendar with book-lock's padlock (`padlock`, exported there) at its lower-right corner,
 * the page cut back around it. A private or blocked date. No solid.
 */
export default defineIcon({
  id: 'calendar-lock',
  tier: 'standard',
  tags: ['date', 'event', 'private', 'locked', 'blocked', 'restricted'],
  category: 'time',
  parts: (ctx) => badgedCalendar(ctx, padlock(ctx), [18, 18.5]),
});
