import { defineIcon, part } from '@castalia/dsl';
import { magnifier } from './book-search.ts';
import { PIN_BADGED, pinElements } from './map-pin-check.ts';
import { cutBack } from './mail-open.ts';

/** Magnifier centre (UI units): mail-search's, a unit into the corner, handle out to 21.5. */
const LENS_C = [18.25, 18.25] as const;

/**
 * Map-pin-search: map-pin-check's badged pin with book-search's magnifier at mail-search's corner place, the
 * pin cut back around it with the badge gap (mail-open's `cutBack`). No solid.
 */
export default defineIcon({
  id: 'map-pin-search',
  tier: 'standard',
  tags: ['location', 'marker', 'find place', 'lookup', 'magnifier', 'explore'],
  category: 'maps',
  parts: (ctx) => {
    const { grid, stroke, p } = ctx;
    const glyph = magnifier(ctx, [...LENS_C], 21.5);
    const gap = Math.max(grid.badge.gap, stroke);
    return {
      pin: part(cutBack(ctx, pinElements(ctx, PIN_BADGED), glyph, gap), { origin: p(...PIN_BADGED.c) }),
      badge: part(glyph, { origin: p(...LENS_C) }),
    };
  },
});
