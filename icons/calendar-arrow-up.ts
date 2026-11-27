import { defineIcon, type Ctx, type Element } from '@castalia/dsl';
import { nudge } from './_motion.ts';
import { arrowBetween } from './arrow-up.ts';
import { badgedCalendar, is16 } from './calendar-check.ts';

/**
 * Corner arrow (UI units): arrow-up's construction (`arrowBetween`) at x 18 between y 15 and 21.5, wings 2.5
 * (2.25 at 16, so the head keeps a stroke clear of the cut page). Up and down span the same run, so the pair
 * mirror.
 */
export function calArrow(ctx: Ctx, dir: 'up' | 'down'): Element[] {
  const wing = is16(ctx) ? 2.25 : 2.5;
  const [top, bottom] = [15, 21.5];
  return dir === 'up' ? arrowBetween(ctx, [18, bottom], [18, top], wing) : arrowBetween(ctx, [18, top], [18, bottom], wing);
}

/** Calendar-arrow-up: the calendar with an up arrow at its lower-right corner, the page cut back around it. No solid. */
export default defineIcon({
  id: 'calendar-arrow-up',
  tier: 'standard',
  tags: ['date', 'event', 'sort', 'ascending', 'earlier', 'arrow'],
  category: 'time',
  parts: (ctx) => badgedCalendar(ctx, calArrow(ctx, 'up'), [18, 18.25]),
  motion: { recipes: [nudge('badge', [0, -1])] },
});
