import { defineIcon, part } from '@castalia/dsl';
import { badgeGap, badgePart, cornerGlyph } from './_badge.ts';
import { PIN_BADGED, pinElements } from './map-pin-check.ts';
import { cutBack } from './mail-open.ts';

/**
 * Map-pin-search: map-pin-check's badged pin with the shared corner magnifier (`_badge.ts`), the pin cut back
 * around it with the badge gap (mail-open's `cutBack`). No solid.
 */
export default defineIcon({
  id: 'map-pin-search',
  tier: 'standard',
  tags: ['location', 'marker', 'find place', 'lookup', 'magnifier', 'explore'],
  category: 'maps',
  parts: (ctx) => {
    const glyph = cornerGlyph(ctx, 'search');
    return {
      pin: part(cutBack(ctx, pinElements(ctx, PIN_BADGED), glyph, badgeGap(ctx)), { origin: ctx.p(...PIN_BADGED.c) }),
      badge: badgePart(ctx, 'search', glyph),
    };
  },
});
