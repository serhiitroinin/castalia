import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { badgedClock } from './clock.ts';

/**
 * Clock-check: the clock with `_badge`'s corner check (the rulebook badge, bottom right), cut back around it
 * with the badge gap. On time, done, scheduled. No solid.
 */
export default defineIcon({
  id: 'clock-check',
  tier: 'standard',
  tags: ['on time', 'done', 'scheduled', 'confirmed', 'time', 'check'],
  category: 'time',
  parts: (ctx) => badgedClock(ctx, cornerGlyph(ctx, 'check'), badgeCentre('check')),
});
