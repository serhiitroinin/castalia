import { defineIcon } from '@castalia/dsl';
import { calPlus, markedCalendar } from './calendar-check.ts';

/**
 * Calendar-plus: calendar-check's page with circle-plus's plus in the date area (arms fitted to the room:
 * under the header at 24, centred on the page below). Add an event. Solid: the filled page with the plus
 * cut out.
 */
export default defineIcon({
  id: 'calendar-plus',
  tier: 'standard',
  tags: ['date', 'event', 'add', 'new', 'schedule', 'plus'],
  category: 'time',
  solid: true,
  parts: (ctx) => markedCalendar(ctx, calPlus(ctx)),
});
