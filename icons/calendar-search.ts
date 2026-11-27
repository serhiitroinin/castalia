import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { badgedCalendar } from './calendar-check.ts';

/**
 * Calendar-search: the calendar with `_badge`'s corner magnifier (the rulebook badge, bottom right), cut back
 * around it with the badge gap. No solid.
 */
export default defineIcon({
  id: 'calendar-search',
  tier: 'standard',
  tags: ['date', 'event', 'find', 'lookup', 'magnifier', 'browse'],
  category: 'time',
  parts: (ctx) => badgedCalendar(ctx, cornerGlyph(ctx, 'search'), badgeCentre('search')),
});
