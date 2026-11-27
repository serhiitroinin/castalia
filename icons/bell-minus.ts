import { defineIcon } from '@castalia/dsl';
import { BADGE_C, cornerGlyph } from './_badge.ts';
import { badgedBell } from './bell-plus.ts';

/** Bell-minus: bell-plus with only the bar, so the pair swaps one stroke. No solid. */
export default defineIcon({
  id: 'bell-minus',
  tier: 'standard',
  tags: ['remove notification', 'reminder', 'alarm', 'unsubscribe', 'fewer alerts', 'minus'],
  category: 'status',
  parts: (ctx) => badgedBell(ctx, cornerGlyph(ctx, 'minus'), BADGE_C),
});
