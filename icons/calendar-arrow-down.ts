import { defineIcon } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { calArrow } from './calendar-arrow-up.ts';
import { badgedCalendar } from './calendar-check.ts';

/** Calendar-arrow-down: calendar-arrow-up mirrored, the head at the foot. No solid. */
export default defineIcon({
  id: 'calendar-arrow-down',
  tier: 'standard',
  tags: ['date', 'event', 'sort', 'descending', 'later', 'arrow'],
  category: 'time',
  parts: (ctx) => badgedCalendar(ctx, calArrow(ctx, 'down'), [18, 18.25]),
  motion: { recipes: [nudge('badge', [0, 1])] },
});
