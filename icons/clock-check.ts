import { defineIcon } from '@castalia/dsl';
import { badgedClock } from './clock.ts';
import { badgeGlyph } from './heart-plus.ts';

/**
 * Clock-check: the clock with heart-plus's corner check (check.ts's mark at the plus's width) bottom right,
 * ring and hands cut back around it with the badge gap. On time, done, scheduled. No solid.
 */
export default defineIcon({
  id: 'clock-check',
  tier: 'standard',
  tags: ['on time', 'done', 'scheduled', 'confirmed', 'time', 'check'],
  category: 'time',
  parts: (ctx) => badgedClock(ctx, badgeGlyph(ctx, 'check')),
});
