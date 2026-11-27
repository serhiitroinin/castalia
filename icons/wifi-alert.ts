import { defineIcon } from '@castalia/dsl';
import { badgeCentre, cornerGlyph } from './_badge.ts';
import { badgedWifi } from './wifi.ts';

/**
 * Wifi-alert: wifi's mark beside `_badge`'s corner exclamation, standing upright in the lower-right corner as a
 * badge (file-check's pattern: the mark placed clear of the glyph by the badge gap, a stroke at 16, its outer
 * wave cut back round it). No solid.
 */
export default defineIcon({
  id: 'wifi-alert',
  tier: 'standard',
  tags: ['wireless', 'warning', 'connection problem', 'network error', 'exclamation', 'internet'],
  category: 'devices',
  parts: (ctx) => badgedWifi(ctx, cornerGlyph(ctx, 'alert'), badgeCentre('alert'), { trimOuter: true }),
});
