import { defineIcon } from '@castalia/dsl';
import { badgedCalendar } from './calendar-check.ts';
import { syncArrows } from './folder-sync.ts';

/** folder-sync's badge centre pulled up-left half a unit, so the lower head stays in the live area. */
const C = [16.5, 16.5] as const;

/** Calendar-sync: the calendar with folder-sync's two chasing arrows at its lower-right corner, the page cut back around them. No solid. */
export default defineIcon({
  id: 'calendar-sync',
  tier: 'standard',
  tags: ['date', 'event', 'synchronize', 'refresh', 'recurring', 'subscribe'],
  category: 'time',
  parts: (ctx) => badgedCalendar(ctx, syncArrows(ctx, [...C]), [...C]),
});
